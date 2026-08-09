// ═══════════════════════════════════════════════════════════════
// Nafas Clinic — Express API Server
// ═══════════════════════════════════════════════════════════════

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { patientRoutes } from './routes/patient.routes';
import { appointmentRoutes } from './routes/appointment.routes';
import { measurementRoutes } from './routes/measurement.routes';
import { nutritionPlanRoutes } from './routes/nutritionPlan.routes';
import { foodRoutes } from './routes/food.routes';
import { checkinRoutes } from './routes/checkin.routes';
import { specialistRoutes } from './routes/specialist.routes';
import { serviceRoutes } from './routes/service.routes';
import { reportRoutes } from './routes/report.routes';
import { adminRoutes } from './routes/admin.routes';
import { publicRoutes } from './routes/public.routes';
import { dashboardRoutes } from './routes/dashboard.routes';

const app = express();
const PORT = process.env.API_PORT || 4000;

// ─── Security ───────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  credentials: true,
}));

// ─── Rate Limiting ──────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, error: 'Too many login attempts, please try again later.' },
});

// ─── Parsing ────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ────────────────────────────────────────
app.use(morgan('dev'));

// ─── Static Files ───────────────────────────────────
app.use('/uploads', express.static('uploads'));

// ─── Routes ─────────────────────────────────────────

// Public routes (no auth required)
app.use('/api/public', publicRoutes);
app.use('/api/auth', authLimiter, authRoutes);

// Protected routes
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/nutrition-plans', nutritionPlanRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/checkins', checkinRoutes);
app.use('/api/specialists', specialistRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', name: 'Nafas Clinic API', timestamp: new Date().toISOString() });
});

// ─── Error Handler ──────────────────────────────────
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌿 Nafas Clinic API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

export default app;
