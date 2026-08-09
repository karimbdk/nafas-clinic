// ═══════════════════════════════════════════════════════════════
// Food Library Routes — CRUD, Search, Categories
// ═══════════════════════════════════════════════════════════════

import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { validate } from '../middleware/validation';

const router = Router();
router.use(authenticate);

const foodSchema = z.object({
  name: z.string(),
  nameAr: z.string(),
  nameFr: z.string().optional(),
  categoryId: z.string(),
  servingSize: z.number().optional(),
  servingUnit: z.string().optional(),
  calories: z.number().optional(),
  protein: z.number().optional(),
  carbohydrates: z.number().optional(),
  fat: z.number().optional(),
  fiber: z.number().optional(),
  sodium: z.number().optional(),
  isLocal: z.boolean().default(false),
});

// ─── List Foods ─────────────────────────────────────
router.get('/', requirePermission('food.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { search, categoryId, local, page = '1', limit = '50' } = req.query;
    const where: Record<string, unknown> = { isActive: true };

    if (categoryId) where.categoryId = String(categoryId);
    if (local === 'true') where.isLocal = true;

    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { nameAr: { contains: String(search) } },
      ];
    }

    const [foods, total] = await Promise.all([
      prisma.food.findMany({
        where,
        include: { category: { select: { name: true, nameAr: true } } },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { name: 'asc' },
      }),
      prisma.food.count({ where }),
    ]);

    return res.json({
      success: true,
      data: foods.map((f) => ({
        id: f.id,
        name: f.name,
        nameAr: f.nameAr,
        nameFr: f.nameFr,
        category: f.category.name,
        categoryAr: f.category.nameAr,
        servingSize: f.servingSize,
        servingUnit: f.servingUnit,
        calories: f.calories,
        protein: f.protein,
        carbohydrates: f.carbohydrates,
        fat: f.fat,
        fiber: f.fiber,
        isLocal: f.isLocal,
        isVerified: f.isVerified,
      })),
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    console.error('List foods error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list foods' });
  }
});

// ─── Categories ─────────────────────────────────────
router.get('/categories', requirePermission('food.view'), async (_req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.foodCategory.findMany({
      include: { _count: { select: { foods: true } } },
      orderBy: { sortOrder: 'asc' },
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    console.error('List categories error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list categories' });
  }
});

// ─── Create Food ────────────────────────────────────
router.post('/', requirePermission('food.manage'), validate(foodSchema), async (req: AuthRequest, res: Response) => {
  try {
    const food = await prisma.food.create({
      data: req.body,
      include: { category: true },
    });
    return res.status(201).json({ success: true, data: food });
  } catch (error) {
    console.error('Create food error:', error);
    return res.status(500).json({ success: false, error: 'Failed to create food' });
  }
});

// ─── Update Food ────────────────────────────────────
router.put('/:id', requirePermission('food.manage'), async (req: AuthRequest, res: Response) => {
  try {
    const food = await prisma.food.update({
      where: { id: req.params.id },
      data: req.body,
      include: { category: true },
    });
    return res.json({ success: true, data: food });
  } catch (error) {
    console.error('Update food error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update food' });
  }
});

// ─── Search Foods (quick) ───────────────────────────
router.get('/search', requirePermission('food.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    if (!q || String(q).length < 2) {
      return res.json({ success: true, data: [] });
    }

    const foods = await prisma.food.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: String(q), mode: 'insensitive' } },
          { nameAr: { contains: String(q) } },
        ],
      },
      include: { category: { select: { nameAr: true } } },
      take: 10,
    });

    return res.json({
      success: true,
      data: foods.map((f) => ({
        id: f.id,
        name: f.name,
        nameAr: f.nameAr,
        category: f.category.nameAr,
        calories: f.calories,
        servingSize: f.servingSize,
        servingUnit: f.servingUnit,
      })),
    });
  } catch (error) {
    console.error('Search foods error:', error);
    return res.status(500).json({ success: false, error: 'Failed to search foods' });
  }
});

export { router as foodRoutes };
