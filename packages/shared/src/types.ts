// ═══════════════════════════════════════════════════════════════
// Nafas Clinic — Shared Type Definitions
// ═══════════════════════════════════════════════════════════════

// ─── Auth ────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: UserSummary;
  accessToken: string;
  refreshToken: string;
}

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  firstNameAr?: string;
  lastNameAr?: string;
  avatarUrl?: string;
  role: string;
  permissions: string[];
}

// ─── Patients ────────────────────────────────────────
export interface PatientListItem {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  firstNameAr?: string;
  lastNameAr?: string;
  phone?: string;
  email?: string;
  gender?: 'MALE' | 'FEMALE';
  dateOfBirth?: string;
  goalType?: string;
  lastVisit?: string;
  nextAppointment?: string;
  isActive: boolean;
}

export interface PatientDetail extends PatientListItem {
  occupation?: string;
  workNature?: string;
  referralSource?: string;
  profile?: PatientProfile;
  goals?: PatientGoal[];
  healthInfo?: PatientHealthInfo;
}

export interface PatientProfile {
  sleepHours?: number;
  wakeUpTime?: string;
  activityLevel?: string;
  weeklyTrainings?: number;
  dailyWaterLiters?: number;
  mealsPerDay?: number;
  preferredFoods?: string[];
  dislikedFoods?: string[];
  foodAllergies?: string[];
  eatingOutFrequency?: string;
}

export interface PatientGoal {
  id: string;
  goalType: string;
  targetWeight?: number;
  targetDate?: string;
  description?: string;
  isActive: boolean;
}

export interface PatientHealthInfo {
  medicalConditions?: string[];
  currentMedications?: string[];
  supplements?: string;
  previousDiets?: string;
  additionalNotes?: string;
}

// ─── Appointments ────────────────────────────────────
export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'RESCHEDULED';

export type AppointmentType = 'FIRST_VISIT' | 'FOLLOW_UP' | 'ASSESSMENT' | 'ONLINE';

export interface AppointmentListItem {
  id: string;
  appointmentNumber: string;
  patientName: string;
  patientNameAr?: string;
  specialistName: string;
  specialistNameAr?: string;
  serviceName: string;
  serviceNameAr?: string;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  type: AppointmentType;
}

export interface BookAppointmentRequest {
  serviceId: string;
  specialistId: string;
  date: string;
  startTime: string;
  patientId?: string;
  type?: AppointmentType;
  notes?: string;
  // For new patients booking online
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

// ─── Measurements ────────────────────────────────────
export interface MeasurementRecord {
  id: string;
  measuredAt: string;
  measuredBy?: string;
  notes?: string;
  values: MeasurementValueItem[];
}

export interface MeasurementValueItem {
  typeCode: string;
  typeName: string;
  typeNameAr: string;
  value: number;
  unit: string;
}

export interface MeasurementProgress {
  typeCode: string;
  typeName: string;
  typeNameAr: string;
  unit: string;
  start: number;
  current: number;
  target?: number;
  change: number;
  history: { date: string; value: number }[];
}

// ─── Nutrition Plans ─────────────────────────────────
export interface NutritionPlanSummary {
  id: string;
  name: string;
  nameAr?: string;
  targetCalories?: number;
  isActive: boolean;
  isTemplate: boolean;
  startDate?: string;
  mealCount: number;
  createdAt: string;
}

export interface NutritionPlanDetail {
  id: string;
  name: string;
  nameAr?: string;
  description?: string;
  targetCalories?: number;
  targetProtein?: number;
  targetCarbs?: number;
  targetFat?: number;
  isActive: boolean;
  isTemplate: boolean;
  instructions?: string;
  instructionsAr?: string;
  startDate?: string;
  endDate?: string;
  meals: NutritionMeal[];
}

export interface NutritionMeal {
  id: string;
  name: string;
  nameAr?: string;
  time?: string;
  sortOrder: number;
  notes?: string;
  notesAr?: string;
  items: NutritionMealItem[];
}

export interface NutritionMealItem {
  id: string;
  foodId?: string;
  foodName?: string;
  foodNameAr?: string;
  customName?: string;
  customNameAr?: string;
  quantity?: number;
  unit?: string;
  isAlternative: boolean;
  alternativeGroup?: number;
  notes?: string;
  notesAr?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

// ─── Food Library ────────────────────────────────────
export interface FoodItem {
  id: string;
  name: string;
  nameAr: string;
  nameFr?: string;
  category: string;
  categoryAr: string;
  servingSize?: number;
  servingUnit?: string;
  calories?: number;
  protein?: number;
  carbohydrates?: number;
  fat?: number;
  fiber?: number;
  isLocal: boolean;
  isVerified: boolean;
}

// ─── Check-ins ───────────────────────────────────────
export interface CheckInSubmission {
  currentWeight?: number;
  adherenceLevel?: number;
  hungerLevel?: number;
  energyLevel?: number;
  sleepQuality?: number;
  trainingCount?: number;
  mainDifficulty?: string;
  notes?: string;
}

export interface CheckInReview {
  id: string;
  patientName: string;
  submittedAt: string;
  currentWeight?: number;
  adherenceLevel?: number;
  hungerLevel?: number;
  energyLevel?: number;
  sleepQuality?: number;
  trainingCount?: number;
  mainDifficulty?: string;
  notes?: string;
  isFlagged: boolean;
  isReviewed: boolean;
}

// ─── Specialists ─────────────────────────────────────
export interface SpecialistPublic {
  id: string;
  firstName: string;
  lastName: string;
  firstNameAr?: string;
  lastNameAr?: string;
  title: string;
  titleEn?: string;
  titleFr?: string;
  qualifications?: string[];
  bio?: string;
  bioAr?: string;
  languages?: string[];
  photoUrl?: string;
  services: { id: string; name: string; nameAr: string }[];
}

// ─── Services ────────────────────────────────────────
export interface ServicePublic {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  nameFr?: string;
  description?: string;
  descriptionAr?: string;
  icon?: string;
  durationMinutes: number;
}

// ─── Packages ────────────────────────────────────────
export interface PackagePublic {
  id: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  price?: number;
  features?: string[];
  featuresAr?: string[];
  followUpCount?: number;
  durationWeeks?: number;
}

// ─── Reports ─────────────────────────────────────────
export interface AppointmentAnalytics {
  totalBookings: number;
  attendanceRate: number;
  cancellationRate: number;
  noShowRate: number;
  busiestDay: string;
  busiestTime: string;
}

export interface PatientAnalytics {
  newPatients: number;
  activePatients: number;
  returningPatients: number;
  followUpRetention: number;
}

// ─── Dashboard Widgets ───────────────────────────────
export interface DashboardStats {
  todayAppointments: number;
  waiting: number;
  completed: number;
  upcomingFollowUps: number;
  newPatientsThisWeek: number;
  checkInsToReview: number;
}

// ─── API Response ────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
