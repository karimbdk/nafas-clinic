// ═══════════════════════════════════════════════════════════════
// Nafas Clinic — Shared Constants
// ═══════════════════════════════════════════════════════════════

// ─── Roles ───────────────────────────────────────────
export const ROLES = {
  ADMIN: 'admin',
  NUTRITIONIST: 'nutritionist',
  RECEPTIONIST: 'receptionist',
  ASSISTANT: 'assistant',
  PATIENT: 'patient',
} as const;

// ─── Appointment Status Flow ─────────────────────────
export const APPOINTMENT_STATUS_FLOW: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW'],
  CHECKED_IN: ['IN_CONSULTATION'],
  IN_CONSULTATION: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
  RESCHEDULED: ['PENDING', 'CONFIRMED'],
};

// ─── Goal Types Labels ──────────────────────────────
export const GOAL_TYPE_LABELS: Record<string, { en: string; ar: string }> = {
  WEIGHT_LOSS: { en: 'Weight Loss', ar: 'إنقاص الوزن' },
  WEIGHT_GAIN: { en: 'Weight Gain', ar: 'زيادة الوزن' },
  MUSCLE_BUILDING: { en: 'Muscle Building', ar: 'بناء العضلات' },
  BODY_RECOMPOSITION: { en: 'Body Recomposition', ar: 'إعادة تركيب الجسم' },
  CLINICAL_NUTRITION: { en: 'Clinical Nutrition', ar: 'تغذية علاجية' },
  SPORTS_PERFORMANCE: { en: 'Sports Performance', ar: 'أداء رياضي' },
  HEALTHY_EATING: { en: 'Healthy Eating', ar: 'أكل صحي' },
  CHILD_NUTRITION: { en: 'Child Nutrition', ar: 'تغذية الأطفال' },
  LIFESTYLE: { en: 'Lifestyle', ar: 'نمط الحياة' },
};

// ─── Measurement Units ──────────────────────────────
export const MEASUREMENT_UNITS: Record<string, { en: string; ar: string }> = {
  kg: { en: 'kg', ar: 'كغ' },
  cm: { en: 'cm', ar: 'سم' },
  '%': { en: '%', ar: '%' },
  'kg/m²': { en: 'kg/m²', ar: 'كغ/م²' },
  level: { en: 'level', ar: 'مستوى' },
};

// ─── Food Units ─────────────────────────────────────
export const FOOD_UNITS = [
  { value: 'g', en: 'grams', ar: 'غرام' },
  { value: 'ml', en: 'milliliters', ar: 'مل' },
  { value: 'piece', en: 'piece', ar: 'قطعة' },
  { value: 'cup', en: 'cup', ar: 'كوب' },
  { value: 'tbsp', en: 'tablespoon', ar: 'ملعقة كبيرة' },
  { value: 'tsp', en: 'teaspoon', ar: 'ملعقة صغيرة' },
  { value: 'slice', en: 'slice', ar: 'شريحة' },
  { value: 'serving', en: 'serving', ar: 'حصة' },
] as const;

// ─── Notification Types ─────────────────────────────
export const NOTIFICATION_TYPES = {
  APPOINTMENT_CONFIRMATION: 'APPOINTMENT_CONFIRMATION',
  APPOINTMENT_REMINDER: 'APPOINTMENT_REMINDER',
  APPOINTMENT_CANCELLED: 'APPOINTMENT_CANCELLED',
  CHECKIN_REMINDER: 'CHECKIN_REMINDER',
  NEW_PLAN: 'NEW_PLAN',
  FOLLOW_UP_DUE: 'FOLLOW_UP_DUE',
  NEW_BOOKING: 'NEW_BOOKING',
  PATIENT_CHECKED_IN: 'PATIENT_CHECKED_IN',
  CHECKIN_REVIEW: 'CHECKIN_REVIEW',
  SYSTEM: 'SYSTEM',
} as const;

// ─── Lead Status Flow ───────────────────────────────
export const LEAD_STATUS_LABELS: Record<string, { en: string; ar: string }> = {
  NEW: { en: 'New Lead', ar: 'عميل جديد' },
  CONTACTED: { en: 'Contacted', ar: 'تم التواصل' },
  APPOINTMENT_BOOKED: { en: 'Appointment Booked', ar: 'تم الحجز' },
  FIRST_VISIT_COMPLETED: { en: 'First Visit', ar: 'الزيارة الأولى' },
  ACTIVE_PATIENT: { en: 'Active Patient', ar: 'مريض نشط' },
  FOLLOW_UP_NEEDED: { en: 'Follow-up Needed', ar: 'يحتاج متابعة' },
  INACTIVE: { en: 'Inactive', ar: 'غير نشط' },
};

// ─── Brand Colors ───────────────────────────────────
export const BRAND_COLORS = {
  primary: '#2E5A3D',
  primaryLight: '#6FAF7B',
  secondary: '#A8CBA1',
  accent: '#EADFC6',
  rose: '#D5B7B8',
  gold: '#D5B78B',
  dark: '#333333',
  white: '#FFFFFF',
  cream: '#FAF8F2',
  sage: '#DDEADF',

  success: '#3E9B68',
  warning: '#D99A3E',
  error: '#C85A54',
  info: '#4A88A8',
} as const;

// ─── Pagination Defaults ────────────────────────────
export const PAGINATION_DEFAULTS = {
  page: 1,
  limit: 20,
  maxLimit: 100,
} as const;

// ─── Date/Time Formats ──────────────────────────────
export const DATE_FORMAT = 'yyyy-MM-dd';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm';
