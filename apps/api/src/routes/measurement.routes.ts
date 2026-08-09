// ═══════════════════════════════════════════════════════════════
// Measurement Routes — Record, History, Progress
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

const measurementSchema = z.object({
  patientId: z.string(),
  notes: z.string().optional(),
  values: z.array(z.object({
    typeCode: z.string(),
    value: z.number(),
  })),
});

// ─── Record Measurement ─────────────────────────────
router.post('/', requirePermission('measurements.create'), validate(measurementSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, notes, values } = req.body;

    // Resolve measurement type IDs
    const types = await prisma.measurementType.findMany({
      where: { code: { in: values.map((v: { typeCode: string }) => v.typeCode) } },
    });

    const measurement = await prisma.measurement.create({
      data: {
        patientId,
        measuredBy: req.user!.id,
        notes,
        values: {
          create: values.map((v: { typeCode: string; value: number }) => {
            const type = types.find((t) => t.code === v.typeCode);
            if (!type) throw new Error(`Unknown measurement type: ${v.typeCode}`);
            return {
              measurementTypeId: type.id,
              value: v.value,
            };
          }),
        },
      },
      include: {
        values: { include: { measurementType: true } },
      },
    });

    await logActivity(req.user!.id, 'measurement.create', 'patient', patientId, { count: values.length }, req);

    return res.status(201).json({ success: true, data: measurement });
  } catch (error) {
    console.error('Create measurement error:', error);
    return res.status(500).json({ success: false, error: 'Failed to record measurement' });
  }
});

// ─── Get Patient Measurements ───────────────────────
router.get('/patient/:patientId', requirePermission('measurements.view'), async (req: AuthRequest, res: Response) => {
  try {
    const measurements = await prisma.measurement.findMany({
      where: { patientId: req.params.patientId },
      include: {
        values: { include: { measurementType: true } },
      },
      orderBy: { measuredAt: 'desc' },
    });

    return res.json({
      success: true,
      data: measurements.map((m) => ({
        id: m.id,
        measuredAt: m.measuredAt.toISOString(),
        notes: m.notes,
        values: m.values.map((v) => ({
          typeCode: v.measurementType.code,
          typeName: v.measurementType.name,
          typeNameAr: v.measurementType.nameAr,
          value: v.value,
          unit: v.measurementType.unit,
        })),
      })),
    });
  } catch (error) {
    console.error('Get measurements error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get measurements' });
  }
});

// ─── Get Progress Data (for charts) ─────────────────
router.get('/patient/:patientId/progress', requirePermission('measurements.view'), async (req: AuthRequest, res: Response) => {
  try {
    const measurements = await prisma.measurement.findMany({
      where: { patientId: req.params.patientId },
      include: { values: { include: { measurementType: true } } },
      orderBy: { measuredAt: 'asc' },
    });

    if (measurements.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Get patient goals for targets
    const goals = await prisma.patientGoal.findMany({
      where: { patientId: req.params.patientId, isActive: true },
    });

    // Group by measurement type
    const typeMap = new Map<string, {
      typeCode: string;
      typeName: string;
      typeNameAr: string;
      unit: string;
      history: { date: string; value: number }[];
    }>();

    for (const m of measurements) {
      for (const v of m.values) {
        const key = v.measurementType.code;
        if (!typeMap.has(key)) {
          typeMap.set(key, {
            typeCode: key,
            typeName: v.measurementType.name,
            typeNameAr: v.measurementType.nameAr,
            unit: v.measurementType.unit,
            history: [],
          });
        }
        typeMap.get(key)!.history.push({
          date: m.measuredAt.toISOString().split('T')[0],
          value: v.value,
        });
      }
    }

    // Calculate progress for each type
    const progress = Array.from(typeMap.values()).map((t) => {
      const first = t.history[0].value;
      const last = t.history[t.history.length - 1].value;
      const target = t.typeCode === 'weight' ? goals.find((g) => g.targetWeight)?.targetWeight : undefined;

      return {
        ...t,
        start: first,
        current: last,
        target,
        change: Number((last - first).toFixed(1)),
      };
    });

    return res.json({ success: true, data: progress });
  } catch (error) {
    console.error('Get progress error:', error);
    return res.status(500).json({ success: false, error: 'Failed to get progress data' });
  }
});

// ─── Compare Two Measurements ───────────────────────
router.get('/compare', requirePermission('measurements.view'), async (req: AuthRequest, res: Response) => {
  try {
    const { id1, id2 } = req.query;

    const [m1, m2] = await Promise.all([
      prisma.measurement.findUnique({
        where: { id: String(id1) },
        include: { values: { include: { measurementType: true } } },
      }),
      prisma.measurement.findUnique({
        where: { id: String(id2) },
        include: { values: { include: { measurementType: true } } },
      }),
    ]);

    if (!m1 || !m2) {
      return res.status(404).json({ success: false, error: 'Measurement not found' });
    }

    const comparison = m1.values.map((v1) => {
      const v2 = m2.values.find((v) => v.measurementTypeId === v1.measurementTypeId);
      return {
        type: v1.measurementType.nameAr,
        unit: v1.measurementType.unit,
        value1: v1.value,
        value2: v2?.value,
        change: v2 ? Number((v2.value - v1.value).toFixed(1)) : null,
      };
    });

    return res.json({
      success: true,
      data: {
        date1: m1.measuredAt.toISOString().split('T')[0],
        date2: m2.measuredAt.toISOString().split('T')[0],
        comparison,
      },
    });
  } catch (error) {
    console.error('Compare error:', error);
    return res.status(500).json({ success: false, error: 'Failed to compare measurements' });
  }
});

export { router as measurementRoutes };
