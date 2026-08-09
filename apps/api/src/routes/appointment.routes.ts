// ═══════════════════════════════════════════════════════════════
// Appointment Routes — Book, Manage, Availability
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

// ─── Schemas ────────────────────────────────────────
const bookSchema = z.object({
  serviceId: z.string(),
  specialistId: z.string(),
  patientId: z.string(),
  date: z.string(),
  startTime: z.string(),
  type: z.enum(['FIRST_VISIT', 'FOLLOW_UP', 'ASSESSMENT', 'ONLINE']).default('FIRST_VISIT'),
  notes: z.string().optional(),
  branchId: z.string().optional(),
});

const statusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED']),
  reason: z.string().optional(),
});

// ─── List Appointments ──────────────────────────────
router.get('/', requirePermission('appointments.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { date, specialistId, status, page = '1', limit = '50' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: Record<string, unknown> = {};
    if (date) where.date = new Date(String(date));
    if (specialistId) where.specialistId = String(specialistId);
    if (status) where.status = String(status);

    // Nutritionists see only their own appointments
    if (req.user!.role === 'nutritionist') {
      const specialist = await prisma.specialist.findUnique({ where: { userId: req.user!.id } });
      if (specialist) where.specialistId = specialist.id;
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          patient: { include: { user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true } } } },
          specialist: { include: { user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true } } } },
          service: { select: { name: true, nameAr: true } },
        },
        skip,
        take: Number(limit),
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      }),
      prisma.appointment.count({ where }),
    ]);

    return res.json({
      success: true,
      data: appointments.map((a) => ({
        id: a.id,
        appointmentNumber: a.appointmentNumber,
        patientId: a.patientId,
        patientName: `${a.patient.user.firstName} ${a.patient.user.lastName}`,
        patientNameAr: a.patient.user.firstNameAr && a.patient.user.lastNameAr
          ? `${a.patient.user.firstNameAr} ${a.patient.user.lastNameAr}`
          : undefined,
        specialistName: `${a.specialist.user.firstName} ${a.specialist.user.lastName}`,
        specialistNameAr: a.specialist.user.firstNameAr && a.specialist.user.lastNameAr
          ? `${a.specialist.user.firstNameAr} ${a.specialist.user.lastNameAr}`
          : undefined,
        serviceName: a.service.name,
        serviceNameAr: a.service.nameAr,
        date: a.date.toISOString().split('T')[0],
        startTime: a.startTime,
        endTime: a.endTime,
        status: a.status,
        type: a.type,
        notes: a.notes,
      })),
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    console.error('List appointments error:', error);
    return res.status(500).json({ success: false, error: 'Failed to list appointments' });
  }
});

// ─── Get Today's Appointments ───────────────────────
router.get('/today', requirePermission('appointments.view'), async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: Record<string, unknown> = {
      date: { gte: today, lt: tomorrow },
    };

    if (req.user!.role === 'nutritionist') {
      const specialist = await prisma.specialist.findUnique({ where: { userId: req.user!.id } });
      if (specialist) where.specialistId = specialist.id;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, firstNameAr: true, lastNameAr: true } } } },
        service: { select: { name: true, nameAr: true } },
      },
      orderBy: { startTime: 'asc' },
    });

    return res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('Today appointments error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get today\'s appointments' });
  }
});

// ─── Get Available Slots ────────────────────────────
router.get('/slots', async (req: AuthRequest, res: Response) => {
  try {
    const { specialistId, date, serviceId } = req.query;

    if (!specialistId || !date) {
      return res.status(400).json({ success: false, error: 'specialistId and date are required' });
    }

    const selectedDate = new Date(String(date));
    const dayOfWeek = selectedDate.getDay();

    // Get availability for this day
    const availability = await prisma.availability.findFirst({
      where: { specialistId: String(specialistId), dayOfWeek, isActive: true },
    });

    if (!availability) {
      return res.json({ success: true, data: [] });
    }

    // Get service duration
    let slotDuration = availability.slotDuration;
    if (serviceId) {
      const service = await prisma.service.findUnique({ where: { id: String(serviceId) } });
      if (service) slotDuration = service.durationMinutes;
    }

    // Check blocked times
    const blocked = await prisma.blockedTime.findMany({
      where: { specialistId: String(specialistId), date: selectedDate },
    });

    if (blocked.some((b) => b.allDay)) {
      return res.json({ success: true, data: [] });
    }

    // Get existing appointments for this date
    const existing = await prisma.appointment.findMany({
      where: {
        specialistId: String(specialistId),
        date: selectedDate,
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      },
    });

    // Generate time slots
    const slots: { time: string; available: boolean }[] = [];
    const [startH, startM] = availability.startTime.split(':').map(Number);
    const [endH, endM] = availability.endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const buffer = availability.bufferMinutes;

    for (let m = startMinutes; m + slotDuration <= endMinutes; m += slotDuration + buffer) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      const timeStr = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;

      // Check if slot is taken
      const isTaken = existing.some((appt) => appt.startTime === timeStr);

      // Check if slot is blocked
      const isBlocked = blocked.some((b) => {
        if (!b.startTime || !b.endTime) return false;
        return timeStr >= b.startTime && timeStr < b.endTime;
      });

      slots.push({ time: timeStr, available: !isTaken && !isBlocked });
    }

    return res.json({ success: true, data: slots });
  } catch (error) {
    console.error('Get slots error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get available slots' });
  }
});

// ─── Book Appointment ───────────────────────────────
router.post('/', requirePermission('appointments.create'), validate(bookSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { serviceId, specialistId, patientId, date, startTime, type, notes, branchId } = req.body;

    // Get service for duration
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    // Calculate end time
    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + service.durationMinutes;
    const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

    // Check for double booking
    const existing = await prisma.appointment.findFirst({
      where: {
        specialistId,
        date: new Date(date),
        startTime,
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      },
    });

    if (existing) {
      return res.status(409).json({ success: false, error: 'This time slot is already booked' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        specialistId,
        serviceId,
        date: new Date(date),
        startTime,
        endTime,
        type,
        notes,
        branchId,
        status: 'PENDING',
        statusHistory: {
          create: {
            toStatus: 'PENDING',
            changedBy: req.user!.id,
          },
        },
      },
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        service: { select: { name: true, nameAr: true } },
      },
    });

    await logActivity(req.user!.id, 'appointment.create', 'appointment', appointment.id, { date, startTime }, req);

    return res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error('Book appointment error:', error);
    return res.status(500).json({ success: false, error: 'Failed to book appointment' });
  }
});

// ─── Update Appointment Status ──────────────────────
router.patch('/:id/status', requirePermission('appointments.edit'), validate(statusSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { status, reason } = req.body;

    const appointment = await prisma.appointment.findUnique({ where: { id: req.params.id } });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    // Validate status transition
    const allowedTransitions: Record<string, string[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW'],
      CHECKED_IN: ['IN_CONSULTATION'],
      IN_CONSULTATION: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: [],
      NO_SHOW: [],
      RESCHEDULED: ['PENDING', 'CONFIRMED'],
    };

    if (!allowedTransitions[appointment.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Cannot transition from ${appointment.status} to ${status}`,
      });
    }

    const updateData: Record<string, unknown> = { status };
    if (status === 'CANCELLED') updateData.cancelReason = reason;
    if (status === 'NO_SHOW') updateData.noShowCount = appointment.noShowCount + 1;

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: {
        ...updateData,
        statusHistory: {
          create: {
            fromStatus: appointment.status,
            toStatus: status,
            changedBy: req.user!.id,
            reason,
          },
        },
      },
    });

    await logActivity(req.user!.id, 'appointment.status', 'appointment', appointment.id, { from: appointment.status, to: status }, req);

    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ success: false, error: 'Failed to update appointment status' });
  }
});

export { router as appointmentRoutes };
