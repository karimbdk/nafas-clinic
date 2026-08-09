// ═══════════════════════════════════════════════════════════════
// Check-in, Specialist, Service, Report, Admin, Public, Dashboard Routes
// ═══════════════════════════════════════════════════════════════

import { Router, Response } from 'express';
import prisma from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requirePermission, requireRole } from '../middleware/rbac';

// ═══════════════════ CHECK-IN ROUTES ═══════════════════
const checkinRouter = Router();
checkinRouter.use(authenticate);

checkinRouter.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const patientId = req.body.patientId;
    // Patients submit their own, staff submit for patients
    const resolvedPatientId = req.user!.role === 'patient'
      ? (await prisma.patient.findUnique({ where: { userId: req.user!.id } }))?.id
      : patientId;

    if (!resolvedPatientId) return res.status(400).json({ success: false, error: 'Patient ID required' });

    const checkIn = await prisma.checkIn.create({
      data: { patientId: resolvedPatientId, ...req.body, patientId: resolvedPatientId },
    });
    return res.status(201).json({ success: true, data: checkIn });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to submit check-in' });
  }
});

checkinRouter.get('/patient/:patientId', requirePermission('checkins.view'), async (req: AuthRequest, res: Response) => {
  try {
    const checkins = await prisma.checkIn.findMany({
      where: { patientId: req.params.patientId },
      orderBy: { submittedAt: 'desc' },
    });
    return res.json({ success: true, data: checkins });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get check-ins' });
  }
});

checkinRouter.get('/pending', requirePermission('checkins.review'), async (_req: AuthRequest, res: Response) => {
  try {
    const pending = await prisma.checkIn.findMany({
      where: { reviewedAt: null },
      include: { patient: { include: { user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true } } } } },
      orderBy: { submittedAt: 'desc' },
    });
    return res.json({ success: true, data: pending });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get pending check-ins' });
  }
});

checkinRouter.patch('/:id/review', requirePermission('checkins.review'), async (req: AuthRequest, res: Response) => {
  try {
    const updated = await prisma.checkIn.update({
      where: { id: req.params.id },
      data: {
        reviewedBy: req.user!.id,
        reviewedAt: new Date(),
        reviewNotes: req.body.notes,
        isFlagged: req.body.isFlagged || false,
        flagReason: req.body.flagReason,
      },
    });
    return res.json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to review check-in' });
  }
});

export { checkinRouter as checkinRoutes };

// ═══════════════════ SPECIALIST ROUTES ═══════════════════
const specialistRouter = Router();
specialistRouter.use(authenticate);

specialistRouter.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const specialists = await prisma.specialist.findMany({
      where: { isAccepting: true },
      include: {
        user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true, avatarUrl: true } },
        services: { include: { service: { select: { id: true, name: true, nameAr: true } } } },
      },
    });
    return res.json({
      success: true,
      data: specialists.map((s) => ({
        id: s.id,
        firstName: s.user.firstName,
        lastName: s.user.lastName,
        firstNameAr: s.user.firstNameAr,
        lastNameAr: s.user.lastNameAr,
        title: s.title,
        titleEn: s.titleEn,
        photoUrl: s.user.avatarUrl || s.photoUrl,
        qualifications: s.qualifications ? JSON.parse(s.qualifications) : [],
        bio: s.bio,
        bioAr: s.bioAr,
        languages: s.languages ? JSON.parse(s.languages) : [],
        services: s.services.map((ss) => ss.service),
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get specialists' });
  }
});

export { specialistRouter as specialistRoutes };

// ═══════════════════ SERVICE ROUTES ═══════════════════
const serviceRouter = Router();
serviceRouter.use(authenticate);

serviceRouter.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    return res.json({ success: true, data: services });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get services' });
  }
});

serviceRouter.post('/', requireRole('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const service = await prisma.service.create({ data: req.body });
    return res.status(201).json({ success: true, data: service });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to create service' });
  }
});

serviceRouter.put('/:id', requireRole('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const service = await prisma.service.update({ where: { id: req.params.id }, data: req.body });
    return res.json({ success: true, data: service });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to update service' });
  }
});

export { serviceRouter as serviceRoutes };

// ═══════════════════ REPORT ROUTES ═══════════════════
const reportRouter = Router();
reportRouter.use(authenticate);
reportRouter.use(requirePermission('reports.view'));

reportRouter.get('/appointments', async (req: AuthRequest, res: Response) => {
  try {
    const { from, to } = req.query;
    const dateFilter: Record<string, unknown> = {};
    if (from) dateFilter.gte = new Date(String(from));
    if (to) dateFilter.lte = new Date(String(to));

    const where = Object.keys(dateFilter).length ? { date: dateFilter } : {};

    const [total, completed, cancelled, noShow] = await Promise.all([
      prisma.appointment.count({ where }),
      prisma.appointment.count({ where: { ...where, status: 'COMPLETED' } }),
      prisma.appointment.count({ where: { ...where, status: 'CANCELLED' } }),
      prisma.appointment.count({ where: { ...where, status: 'NO_SHOW' } }),
    ]);

    return res.json({
      success: true,
      data: {
        totalBookings: total,
        completed,
        cancelled,
        noShow,
        attendanceRate: total > 0 ? Number(((completed / total) * 100).toFixed(1)) : 0,
        cancellationRate: total > 0 ? Number(((cancelled / total) * 100).toFixed(1)) : 0,
        noShowRate: total > 0 ? Number(((noShow / total) * 100).toFixed(1)) : 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get report' });
  }
});

reportRouter.get('/patients', async (_req: AuthRequest, res: Response) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [total, newPatients, active] = await Promise.all([
      prisma.patient.count(),
      prisma.patient.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.patient.count({ where: { isActive: true } }),
    ]);

    return res.json({
      success: true,
      data: { totalPatients: total, newPatients, activePatients: active },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get report' });
  }
});

export { reportRouter as reportRoutes };

// ═══════════════════ ADMIN ROUTES ═══════════════════
const adminRouter = Router();
adminRouter.use(authenticate);
adminRouter.use(requireRole('admin'));

adminRouter.get('/staff', async (_req: AuthRequest, res: Response) => {
  try {
    const staff = await prisma.user.findMany({
      where: { role: { name: { not: 'patient' } } },
      include: { role: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({
      success: true,
      data: staff.map((u) => ({
        id: u.id,
        email: u.email,
        phone: u.phone,
        firstName: u.firstName,
        lastName: u.lastName,
        firstNameAr: u.firstNameAr,
        lastNameAr: u.lastNameAr,
        role: u.role.name,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get staff' });
  }
});

adminRouter.get('/audit-log', async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '50', userId, action } = req.query;
    const where: Record<string, unknown> = {};
    if (userId) where.userId = String(userId);
    if (action) where.action = { contains: String(action) };

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.activityLog.count({ where }),
    ]);
    return res.json({
      success: true,
      data: logs,
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get audit log' });
  }
});

adminRouter.get('/roles', async (_req: AuthRequest, res: Response) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
    });
    return res.json({ success: true, data: roles });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get roles' });
  }
});

export { adminRouter as adminRoutes };

// ═══════════════════ PUBLIC ROUTES (no auth) ═══════════════════
const publicRouter = Router();

publicRouter.get('/services', async (_req, res) => {
  try {
    const services = await prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return res.json({ success: true, data: services });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get services' });
  }
});

publicRouter.get('/specialists', async (_req, res) => {
  try {
    const specialists = await prisma.specialist.findMany({
      where: { isAccepting: true },
      include: {
        user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true, avatarUrl: true } },
        services: { include: { service: { select: { id: true, name: true, nameAr: true } } } },
      },
    });
    return res.json({
      success: true,
      data: specialists.map((s) => ({
        id: s.id,
        firstName: s.user.firstName,
        lastName: s.user.lastName,
        firstNameAr: s.user.firstNameAr,
        lastNameAr: s.user.lastNameAr,
        title: s.title,
        titleEn: s.titleEn,
        photoUrl: s.user.avatarUrl || s.photoUrl,
        qualifications: s.qualifications ? JSON.parse(s.qualifications) : [],
        bioAr: s.bioAr,
        languages: s.languages ? JSON.parse(s.languages) : [],
        services: s.services.map((ss) => ss.service),
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get specialists' });
  }
});

publicRouter.get('/packages', async (_req, res) => {
  try {
    const packages = await prisma.package.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return res.json({
      success: true,
      data: packages.map((p) => ({
        ...p,
        features: p.features ? JSON.parse(p.features) : [],
        featuresAr: p.featuresAr ? JSON.parse(p.featuresAr) : [],
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get packages' });
  }
});

publicRouter.get('/faqs', async (_req, res) => {
  try {
    const faqs = await prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return res.json({ success: true, data: faqs });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get FAQs' });
  }
});

publicRouter.get('/slots', async (req, res) => {
  try {
    const { specialistId, date, serviceId } = req.query;
    if (!specialistId || !date) return res.status(400).json({ success: false, error: 'specialistId and date required' });

    const selectedDate = new Date(String(date));
    const dayOfWeek = selectedDate.getDay();

    const availability = await prisma.availability.findFirst({ where: { specialistId: String(specialistId), dayOfWeek, isActive: true } });
    if (!availability) return res.json({ success: true, data: [] });

    let slotDuration = availability.slotDuration;
    if (serviceId) {
      const service = await prisma.service.findUnique({ where: { id: String(serviceId) } });
      if (service) slotDuration = service.durationMinutes;
    }

    const blocked = await prisma.blockedTime.findMany({ where: { specialistId: String(specialistId), date: selectedDate } });
    if (blocked.some((b) => b.allDay)) return res.json({ success: true, data: [] });

    const existing = await prisma.appointment.findMany({
      where: { specialistId: String(specialistId), date: selectedDate, status: { notIn: ['CANCELLED', 'NO_SHOW'] } },
    });

    const slots: { time: string; available: boolean }[] = [];
    const [startH, startM] = availability.startTime.split(':').map(Number);
    const [endH, endM] = availability.endTime.split(':').map(Number);
    const startMin = startH * 60 + startM;
    const endMin = endH * 60 + endM;

    for (let m = startMin; m + slotDuration <= endMin; m += slotDuration + availability.bufferMinutes) {
      const timeStr = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const isTaken = existing.some((a) => a.startTime === timeStr);
      const isBlocked = blocked.some((b) => b.startTime && b.endTime && timeStr >= b.startTime && timeStr < b.endTime);
      slots.push({ time: timeStr, available: !isTaken && !isBlocked });
    }

    return res.json({ success: true, data: slots });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get slots' });
  }
});

export { publicRouter as publicRoutes };

// ═══════════════════ DASHBOARD ROUTES ═══════════════════
const dashboardRouter = Router();
dashboardRouter.use(authenticate);

dashboardRouter.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const where: Record<string, unknown> = {};
    if (req.user!.role === 'nutritionist') {
      const specialist = await prisma.specialist.findUnique({ where: { userId: req.user!.id } });
      if (specialist) where.specialistId = specialist.id;
    }

    const [todayAppts, waiting, completed, followUps, newPatients, checkInsToReview] = await Promise.all([
      prisma.appointment.count({ where: { ...where, date: { gte: today, lt: tomorrow } } }),
      prisma.appointment.count({ where: { ...where, date: { gte: today, lt: tomorrow }, status: { in: ['CONFIRMED', 'CHECKED_IN'] } } }),
      prisma.appointment.count({ where: { ...where, date: { gte: today, lt: tomorrow }, status: 'COMPLETED' } }),
      prisma.appointment.count({ where: { ...where, date: { gte: tomorrow }, status: { in: ['PENDING', 'CONFIRMED'] } } }),
      prisma.patient.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.checkIn.count({ where: { reviewedAt: null } }),
    ]);

    return res.json({
      success: true,
      data: { todayAppointments: todayAppts, waiting, completed, upcomingFollowUps: followUps, newPatientsThisWeek: newPatients, checkInsToReview },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get dashboard stats' });
  }
});

export { dashboardRouter as dashboardRoutes };
