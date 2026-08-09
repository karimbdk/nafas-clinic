// ═══════════════════════════════════════════════════════════════
// Nutrition Plan Routes — CRUD, Builder, Templates
// ═══════════════════════════════════════════════════════════════

import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { validate } from '../middleware/validation';
import { logActivity } from '../middleware/audit';

const router = Router();
router.use(authenticate);

const mealItemSchema = z.object({
  foodId: z.string().optional(),
  customName: z.string().optional(),
  customNameAr: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
  isAlternative: z.boolean().default(false),
  alternativeGroup: z.number().optional(),
  notes: z.string().optional(),
  notesAr: z.string().optional(),
  sortOrder: z.number().default(0),
});

const mealSchema = z.object({
  name: z.string(),
  nameAr: z.string().optional(),
  time: z.string().optional(),
  sortOrder: z.number().default(0),
  notes: z.string().optional(),
  notesAr: z.string().optional(),
  items: z.array(mealItemSchema).default([]),
});

const planSchema = z.object({
  patientId: z.string().optional(),
  name: z.string(),
  nameAr: z.string().optional(),
  description: z.string().optional(),
  targetCalories: z.number().optional(),
  targetProtein: z.number().optional(),
  targetCarbs: z.number().optional(),
  targetFat: z.number().optional(),
  isTemplate: z.boolean().default(false),
  templateName: z.string().optional(),
  instructions: z.string().optional(),
  instructionsAr: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  meals: z.array(mealSchema).default([]),
});

// ─── List Plans ─────────────────────────────────────
router.get('/', requirePermission('plans.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, template, page = '1', limit = '20' } = req.query;
    const where: Record<string, unknown> = {};

    if (patientId) where.patientId = String(patientId);
    if (template === 'true') where.isTemplate = true;
    if (template === 'false') where.isTemplate = false;

    const [plans, total] = await Promise.all([
      prisma.nutritionPlan.findMany({
        where,
        include: { _count: { select: { meals: true } } },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.nutritionPlan.count({ where }),
    ]);

    return res.json({
      success: true,
      data: plans.map((p) => ({
        id: p.id,
        name: p.name,
        nameAr: p.nameAr,
        targetCalories: p.targetCalories,
        isActive: p.isActive,
        isTemplate: p.isTemplate,
        templateName: p.templateName,
        startDate: p.startDate?.toISOString(),
        mealCount: p._count.meals,
        createdAt: p.createdAt.toISOString(),
      })),
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    console.error('List plans error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list plans' });
  }
});

// ─── Get Plan Detail ────────────────────────────────
router.get('/:id', requirePermission('plans.view'), async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.nutritionPlan.findUnique({
      where: { id: req.params.id },
      include: {
        meals: {
          orderBy: { sortOrder: 'asc' },
          include: {
            items: {
              orderBy: { sortOrder: 'asc' },
              include: { food: { include: { category: true } } },
            },
          },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ success: false, error: 'Plan not found' });
    }

    return res.json({
      success: true,
      data: {
        ...plan,
        meals: plan.meals.map((m) => ({
          id: m.id,
          name: m.name,
          nameAr: m.nameAr,
          time: m.time,
          sortOrder: m.sortOrder,
          notes: m.notes,
          notesAr: m.notesAr,
          items: m.items.map((item) => ({
            id: item.id,
            foodId: item.foodId,
            foodName: item.food?.name,
            foodNameAr: item.food?.nameAr,
            customName: item.customName,
            customNameAr: item.customNameAr,
            quantity: item.quantity,
            unit: item.unit,
            isAlternative: item.isAlternative,
            alternativeGroup: item.alternativeGroup,
            notes: item.notes,
            notesAr: item.notesAr,
            calories: item.food?.calories,
            protein: item.food?.protein,
            carbs: item.food?.carbohydrates,
            fat: item.food?.fat,
          })),
        })),
      },
    });
  } catch (error) {
    console.error('Get plan error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get plan' });
  }
});

// ─── Create Plan ────────────────────────────────────
router.post('/', requirePermission('plans.create'), validate(planSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, meals, startDate, endDate, ...planData } = req.body;

    // Get specialist
    const specialist = await prisma.specialist.findUnique({ where: { userId: req.user!.id } });

    // Deactivate previous active plans for patient
    if (patientId && !planData.isTemplate) {
      await prisma.nutritionPlan.updateMany({
        where: { patientId, isActive: true },
        data: { isActive: false },
      });
    }

    const plan = await prisma.nutritionPlan.create({
      data: {
        ...planData,
        patientId: patientId || null,
        specialistId: specialist?.id || null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        meals: {
          create: meals.map((meal: z.infer<typeof mealSchema>) => ({
            name: meal.name,
            nameAr: meal.nameAr,
            time: meal.time,
            sortOrder: meal.sortOrder,
            notes: meal.notes,
            notesAr: meal.notesAr,
            items: {
              create: meal.items.map((item: z.infer<typeof mealItemSchema>) => ({
                foodId: item.foodId || null,
                customName: item.customName,
                customNameAr: item.customNameAr,
                quantity: item.quantity,
                unit: item.unit,
                isAlternative: item.isAlternative,
                alternativeGroup: item.alternativeGroup,
                notes: item.notes,
                notesAr: item.notesAr,
                sortOrder: item.sortOrder,
              })),
            },
          })),
        },
      },
      include: { meals: { include: { items: true } } },
    });

    await logActivity(req.user!.id, 'plan.create', 'nutrition_plan', plan.id, { patientId, isTemplate: planData.isTemplate }, req);

    return res.status(201).json({ success: true, data: plan });
  } catch (error) {
    console.error('Create plan error:', error);
    return res.status(500).json({ success: false, error: 'Failed to create plan' });
  }
});

// ─── Duplicate Plan ─────────────────────────────────
router.post('/:id/duplicate', requirePermission('plans.create'), async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, name } = req.body;

    const source = await prisma.nutritionPlan.findUnique({
      where: { id: req.params.id },
      include: {
        meals: {
          include: { items: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!source) {
      return res.status(404).json({ success: false, error: 'Source plan not found' });
    }

    const specialist = await prisma.specialist.findUnique({ where: { userId: req.user!.id } });

    const duplicate = await prisma.nutritionPlan.create({
      data: {
        name: name || `${source.name} (Copy)`,
        nameAr: source.nameAr,
        description: source.description,
        targetCalories: source.targetCalories,
        targetProtein: source.targetProtein,
        targetCarbs: source.targetCarbs,
        targetFat: source.targetFat,
        instructions: source.instructions,
        instructionsAr: source.instructionsAr,
        isTemplate: !patientId,
        patientId: patientId || null,
        specialistId: specialist?.id || null,
        meals: {
          create: source.meals.map((meal) => ({
            name: meal.name,
            nameAr: meal.nameAr,
            time: meal.time,
            sortOrder: meal.sortOrder,
            notes: meal.notes,
            notesAr: meal.notesAr,
            items: {
              create: meal.items.map((item) => ({
                foodId: item.foodId,
                customName: item.customName,
                customNameAr: item.customNameAr,
                quantity: item.quantity,
                unit: item.unit,
                isAlternative: item.isAlternative,
                alternativeGroup: item.alternativeGroup,
                notes: item.notes,
                notesAr: item.notesAr,
                sortOrder: item.sortOrder,
              })),
            },
          })),
        },
      },
    });

    return res.status(201).json({ success: true, data: duplicate });
  } catch (error) {
    console.error('Duplicate plan error:', error);
    return res.status(500).json({ success: false, error: 'Failed to duplicate plan' });
  }
});

// ─── Templates ──────────────────────────────────────
router.get('/templates/list', requirePermission('plans.templates'), async (_req: AuthRequest, res: Response) => {
  try {
    const templates = await prisma.nutritionPlan.findMany({
      where: { isTemplate: true },
      include: { _count: { select: { meals: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: templates });
  } catch (error) {
    console.error('List templates error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list templates' });
  }
});

export { router as nutritionPlanRoutes };
