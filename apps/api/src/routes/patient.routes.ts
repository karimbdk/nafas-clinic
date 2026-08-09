// ═══════════════════════════════════════════════════════════════
// Patient Routes — CRUD, Search, Profile
// ═══════════════════════════════════════════════════════════════

import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { validate } from '../middleware/validation';
import { logActivity } from '../middleware/audit';

const router = Router();

// All patient routes require authentication
router.use(authenticate);

// ─── Validation Schemas ─────────────────────────────
const createPatientSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  firstNameAr: z.string().optional(),
  lastNameAr: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
  occupation: z.string().optional(),
  workNature: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE']).optional(),
  referralSource: z.string().optional(),
  notes: z.string().optional(),
});

const updatePatientSchema = createPatientSchema.partial();

// ─── List Patients ──────────────────────────────────
router.get('/', requirePermission('patients.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { search, page = '1', limit = '20', status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: Record<string, unknown> = {};
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;

    if (search) {
      where.OR = [
        { user: { firstName: { contains: String(search), mode: 'insensitive' } } },
        { user: { lastName: { contains: String(search), mode: 'insensitive' } } },
        { user: { phone: { contains: String(search) } } },
        { patientNumber: { contains: String(search), mode: 'insensitive' } },
        { user: { email: { contains: String(search), mode: 'insensitive' } } },
      ];
    }

    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        where,
        include: {
          user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true, phone: true, email: true } },
          goals: { where: { isActive: true }, take: 1 },
          appointments: {
            where: { status: { in: ['PENDING', 'CONFIRMED'] } },
            orderBy: { date: 'asc' },
            take: 1,
          },
        },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.patient.count({ where }),
    ]);

    return res.json({
      success: true,
      data: patients.map((p) => ({
        id: p.id,
        patientNumber: p.patientNumber,
        firstName: p.user.firstName,
        lastName: p.user.lastName,
        firstNameAr: p.user.firstNameAr,
        lastNameAr: p.user.lastNameAr,
        phone: p.user.phone,
        email: p.user.email,
        gender: p.gender,
        dateOfBirth: p.dateOfBirth?.toISOString(),
        goalType: p.goals[0]?.goalType,
        nextAppointment: p.appointments[0]?.date?.toISOString(),
        isActive: p.isActive,
      })),
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('List patients error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list patients' });
  }
});

// ─── Get Patient by ID ──────────────────────────────
router.get('/:id', requirePermission('patients.view'), async (req: AuthRequest, res: Response) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, firstNameAr: true, lastNameAr: true, phone: true, email: true, avatarUrl: true } },
        profile: true,
        goals: true,
        healthInfo: req.user!.permissions.includes('patients.health_info') || req.user!.role === 'admin' ? true : false,
      },
    });

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    await logActivity(req.user!.id, 'patient.view', 'patient', patient.id, undefined, req);

    return res.json({ success: true, data: patient });
  } catch (error) {
    console.error('Get patient error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get patient' });
  }
});

// ─── Create Patient ─────────────────────────────────
router.post('/', requirePermission('patients.create'), validate(createPatientSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { email, phone, firstName, lastName, firstNameAr, lastNameAr, dateOfBirth, gender, occupation, workNature, referralSource, notes } = req.body;

    // Get patient role
    const patientRole = await prisma.role.findUnique({ where: { name: 'patient' } });
    if (!patientRole) {
      return res.status(500).json({ success: false, error: 'Patient role not configured' });
    }

    // Generate patient number
    const lastPatient = await prisma.patient.findFirst({ orderBy: { createdAt: 'desc' } });
    const nextNum = lastPatient ? parseInt(lastPatient.patientNumber.replace('P-', '')) + 1 : 1;
    const patientNumber = `P-${String(nextNum).padStart(3, '0')}`;

    // Generate a random password (patient will reset via onboarding)
    const bcrypt = await import('bcrypt');
    const tempPassword = await bcrypt.hash(`temp_${Date.now()}`, 12);

    const patient = await prisma.patient.create({
      data: {
        patientNumber,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender,
        occupation,
        workNature,
        referralSource,
        notes,
        user: {
          create: {
            email: email || `patient_${patientNumber.toLowerCase()}@nafas-clinic.local`,
            phone,
            passwordHash: tempPassword,
            firstName,
            lastName,
            firstNameAr,
            lastNameAr,
            roleId: patientRole.id,
          },
        },
        profile: { create: {} },
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } },
      },
    });

    await logActivity(req.user!.id, 'patient.create', 'patient', patient.id, { patientNumber }, req);

    return res.status(201).json({ success: true, data: patient });
  } catch (error) {
    console.error('Create patient error:', error);
    return res.status(500).json({ success: false, error: 'Failed to create patient' });
  }
});

// ─── Update Patient ─────────────────────────────────
router.put('/:id', requirePermission('patients.edit'), validate(updatePatientSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, lastName, firstNameAr, lastNameAr, phone, email, dateOfBirth, gender, occupation, workNature, referralSource, notes } = req.body;

    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id },
      include: { user: true },
    });

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    // Update user fields
    if (firstName || lastName || firstNameAr || lastNameAr || phone || email) {
      await prisma.user.update({
        where: { id: patient.userId },
        data: {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(firstNameAr && { firstNameAr }),
          ...(lastNameAr && { lastNameAr }),
          ...(phone && { phone }),
          ...(email && { email }),
        },
      });
    }

    // Update patient fields
    const updated = await prisma.patient.update({
      where: { id: req.params.id },
      data: {
        ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
        ...(gender && { gender }),
        ...(occupation !== undefined && { occupation }),
        ...(workNature && { workNature }),
        ...(referralSource !== undefined && { referralSource }),
        ...(notes !== undefined && { notes }),
      },
      include: {
        user: { select: { firstName: true, lastName: true, phone: true, email: true } },
      },
    });

    await logActivity(req.user!.id, 'patient.update', 'patient', patient.id, undefined, req);

    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update patient error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update patient' });
  }
});

// ─── Update Patient Profile (Lifestyle/Food History) ─
router.put('/:id/profile', requirePermission('patients.edit'), async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.patientProfile.upsert({
      where: { patientId: req.params.id },
      update: req.body,
      create: { patientId: req.params.id, ...req.body },
    });

    await logActivity(req.user!.id, 'patient.profile.update', 'patient', req.params.id, undefined, req);

    return res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

// ─── Patient Goals ──────────────────────────────────
router.post('/:id/goals', requirePermission('patients.edit'), async (req: AuthRequest, res: Response) => {
  try {
    const { goalType, targetWeight, targetDate, description } = req.body;

    // Deactivate previous goals of same type
    await prisma.patientGoal.updateMany({
      where: { patientId: req.params.id, goalType, isActive: true },
      data: { isActive: false },
    });

    const goal = await prisma.patientGoal.create({
      data: {
        patientId: req.params.id,
        goalType,
        targetWeight,
        targetDate: targetDate ? new Date(targetDate) : undefined,
        description,
      },
    });

    return res.status(201).json({ success: true, data: goal });
  } catch (error) {
    console.error('Create goal error:', error);
    return res.status(500).json({ success: false, error: 'Failed to create goal' });
  }
});

// ─── Patient Timeline ───────────────────────────────
router.get('/:id/timeline', requirePermission('patients.view'), async (req: AuthRequest, res: Response) => {
  try {
    const patientId = req.params.id;
    const limit = Number(req.query.limit) || 20;

    const [appointments, measurements, plans, checkins, notes] = await Promise.all([
      prisma.appointment.findMany({
        where: { patientId },
        orderBy: { date: 'desc' },
        take: limit,
        include: { service: true },
      }),
      prisma.measurement.findMany({
        where: { patientId },
        orderBy: { measuredAt: 'desc' },
        take: limit,
      }),
      prisma.nutritionPlan.findMany({
        where: { patientId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.checkIn.findMany({
        where: { patientId },
        orderBy: { submittedAt: 'desc' },
        take: limit,
      }),
      prisma.clinicalNote.findMany({
        where: { patientId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
    ]);

    // Merge and sort by date
    const timeline = [
      ...appointments.map((a) => ({ type: 'appointment', date: a.date, data: { status: a.status, service: a.service.nameAr } })),
      ...measurements.map((m) => ({ type: 'measurement', date: m.measuredAt, data: { id: m.id } })),
      ...plans.map((p) => ({ type: 'plan', date: p.createdAt, data: { name: p.nameAr || p.name, isActive: p.isActive } })),
      ...checkins.map((c) => ({ type: 'checkin', date: c.submittedAt, data: { adherence: c.adherenceLevel, weight: c.currentWeight } })),
      ...notes.map((n) => ({ type: 'note', date: n.createdAt, data: { type: n.type } })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit);

    return res.json({ success: true, data: timeline });
  } catch (error) {
    console.error('Timeline error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get timeline' });
  }
});

export { router as patientRoutes };
