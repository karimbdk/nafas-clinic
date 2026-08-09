// ═══════════════════════════════════════════════════════════════
// Nafas Clinic — Database Seed Data
// ═══════════════════════════════════════════════════════════════

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Nafas Clinic database...\n');

  // ─── Roles ────────────────────────────────────────
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: { name: 'admin', nameAr: 'مدير النظام', description: 'Full system access', isSystem: true },
    }),
    prisma.role.upsert({
      where: { name: 'nutritionist' },
      update: {},
      create: { name: 'nutritionist', nameAr: 'أخصائي تغذية', description: 'Clinical access', isSystem: true },
    }),
    prisma.role.upsert({
      where: { name: 'receptionist' },
      update: {},
      create: { name: 'receptionist', nameAr: 'موظف استقبال', description: 'Scheduling and check-in', isSystem: true },
    }),
    prisma.role.upsert({
      where: { name: 'assistant' },
      update: {},
      create: { name: 'assistant', nameAr: 'مساعد', description: 'Limited clinical access', isSystem: true },
    }),
    prisma.role.upsert({
      where: { name: 'patient' },
      update: {},
      create: { name: 'patient', nameAr: 'مريض', description: 'Patient portal access', isSystem: true },
    }),
  ]);

  const [adminRole, nutritionistRole, receptionistRole, _assistantRole, patientRole] = roles;
  console.log('✅ Roles created');

  // ─── Permissions ──────────────────────────────────
  const permissionDefs = [
    // Patients
    { code: 'patients.view', name: 'View Patients', nameAr: 'عرض المرضى', module: 'patients' },
    { code: 'patients.create', name: 'Create Patients', nameAr: 'إضافة مرضى', module: 'patients' },
    { code: 'patients.edit', name: 'Edit Patients', nameAr: 'تعديل المرضى', module: 'patients' },
    { code: 'patients.delete', name: 'Delete Patients', nameAr: 'حذف المرضى', module: 'patients' },
    { code: 'patients.health_info', name: 'View Health Info', nameAr: 'عرض المعلومات الصحية', module: 'patients' },
    // Appointments
    { code: 'appointments.view', name: 'View Appointments', nameAr: 'عرض المواعيد', module: 'appointments' },
    { code: 'appointments.create', name: 'Create Appointments', nameAr: 'إنشاء مواعيد', module: 'appointments' },
    { code: 'appointments.edit', name: 'Edit Appointments', nameAr: 'تعديل المواعيد', module: 'appointments' },
    { code: 'appointments.cancel', name: 'Cancel Appointments', nameAr: 'إلغاء المواعيد', module: 'appointments' },
    // Nutrition Plans
    { code: 'plans.view', name: 'View Plans', nameAr: 'عرض الخطط', module: 'plans' },
    { code: 'plans.create', name: 'Create Plans', nameAr: 'إنشاء خطط', module: 'plans' },
    { code: 'plans.edit', name: 'Edit Plans', nameAr: 'تعديل خطط', module: 'plans' },
    { code: 'plans.templates', name: 'Manage Templates', nameAr: 'إدارة القوالب', module: 'plans' },
    // Measurements
    { code: 'measurements.view', name: 'View Measurements', nameAr: 'عرض القياسات', module: 'measurements' },
    { code: 'measurements.create', name: 'Record Measurements', nameAr: 'تسجيل القياسات', module: 'measurements' },
    // Check-ins
    { code: 'checkins.view', name: 'View Check-ins', nameAr: 'عرض المتابعات', module: 'checkins' },
    { code: 'checkins.review', name: 'Review Check-ins', nameAr: 'مراجعة المتابعات', module: 'checkins' },
    // Food Library
    { code: 'food.view', name: 'View Food Library', nameAr: 'عرض مكتبة الأغذية', module: 'food' },
    { code: 'food.manage', name: 'Manage Food Library', nameAr: 'إدارة مكتبة الأغذية', module: 'food' },
    // Staff
    { code: 'staff.view', name: 'View Staff', nameAr: 'عرض الطاقم', module: 'staff' },
    { code: 'staff.manage', name: 'Manage Staff', nameAr: 'إدارة الطاقم', module: 'staff' },
    // Reports
    { code: 'reports.view', name: 'View Reports', nameAr: 'عرض التقارير', module: 'reports' },
    { code: 'reports.export', name: 'Export Reports', nameAr: 'تصدير التقارير', module: 'reports' },
    // Settings
    { code: 'settings.view', name: 'View Settings', nameAr: 'عرض الإعدادات', module: 'settings' },
    { code: 'settings.manage', name: 'Manage Settings', nameAr: 'إدارة الإعدادات', module: 'settings' },
    // CRM
    { code: 'crm.view', name: 'View CRM', nameAr: 'عرض إدارة العملاء', module: 'crm' },
    { code: 'crm.manage', name: 'Manage CRM', nameAr: 'إدارة العملاء', module: 'crm' },
    // Audit
    { code: 'audit.view', name: 'View Audit Logs', nameAr: 'عرض سجل المراجعة', module: 'audit' },
  ];

  const permissions = await Promise.all(
    permissionDefs.map((p) =>
      prisma.permission.upsert({
        where: { code: p.code },
        update: {},
        create: p,
      })
    )
  );
  console.log('✅ Permissions created');

  // ─── Role Permissions ─────────────────────────────
  const allPermCodes = permissionDefs.map((p) => p.code);

  // Admin gets everything
  const adminPerms = allPermCodes;
  // Nutritionist gets clinical permissions
  const nutritionistPerms = allPermCodes.filter(
    (c) => !c.startsWith('staff.') && !c.startsWith('settings.') && !c.startsWith('audit.')
  );
  // Receptionist gets scheduling permissions
  const receptionistPerms = [
    'patients.view', 'patients.create',
    'appointments.view', 'appointments.create', 'appointments.edit', 'appointments.cancel',
    'crm.view',
  ];

  for (const rolePerms of [
    { role: adminRole, perms: adminPerms },
    { role: nutritionistRole, perms: nutritionistPerms },
    { role: receptionistRole, perms: receptionistPerms },
  ]) {
    for (const permCode of rolePerms.perms) {
      const perm = permissions.find((p) => p.code === permCode);
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: rolePerms.role.id, permissionId: perm.id } },
          update: {},
          create: { roleId: rolePerms.role.id, permissionId: perm.id },
        });
      }
    }
  }
  console.log('✅ Role permissions assigned');

  // ─── Branch ───────────────────────────────────────
  const mainBranch = await prisma.branch.upsert({
    where: { id: 'branch-main' },
    update: {},
    create: {
      id: 'branch-main',
      name: 'Nafas Clinic — Main',
      nameAr: 'عيادة نَفَس — الرئيسية',
      address: 'Algiers, Algeria',
      addressAr: 'الجزائر العاصمة',
      phone: '+213 XX XX XX XX',
      isActive: true,
      isMain: true,
      workingHours: JSON.stringify({
        sunday: { open: '09:00', close: '17:00' },
        monday: { open: '09:00', close: '17:00' },
        tuesday: { open: '09:00', close: '17:00' },
        wednesday: { open: '09:00', close: '17:00' },
        thursday: { open: '09:00', close: '17:00' },
        friday: null,
        saturday: { open: '09:00', close: '13:00' },
      }),
    },
  });

  await prisma.room.upsert({
    where: { id: 'room-1' },
    update: {},
    create: { id: 'room-1', branchId: mainBranch.id, name: 'Room 1', nameAr: 'غرفة 1' },
  });
  await prisma.room.upsert({
    where: { id: 'room-2' },
    update: {},
    create: { id: 'room-2', branchId: mainBranch.id, name: 'Room 2', nameAr: 'غرفة 2' },
  });
  console.log('✅ Branch & rooms created');

  // ─── Staff Users ──────────────────────────────────
  const hashedPassword = await bcrypt.hash('NafasDemo2024!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nafas-clinic.com' },
    update: {},
    create: {
      email: 'admin@nafas-clinic.com',
      phone: '+213550000001',
      passwordHash: hashedPassword,
      firstName: 'Admin',
      lastName: 'Nafas',
      firstNameAr: 'مدير',
      lastNameAr: 'نفس',
      roleId: adminRole.id,
    },
  });

  const drUser = await prisma.user.upsert({
    where: { email: 'dr.lina@nafas-clinic.com' },
    update: {},
    create: {
      email: 'dr.lina@nafas-clinic.com',
      phone: '+213550000002',
      passwordHash: hashedPassword,
      firstName: 'Lina',
      lastName: 'Benali',
      firstNameAr: 'لينا',
      lastNameAr: 'بن علي',
      roleId: nutritionistRole.id,
    },
  });

  const drUser2 = await prisma.user.upsert({
    where: { email: 'dr.karim@nafas-clinic.com' },
    update: {},
    create: {
      email: 'dr.karim@nafas-clinic.com',
      phone: '+213550000003',
      passwordHash: hashedPassword,
      firstName: 'Karim',
      lastName: 'Messaoudi',
      firstNameAr: 'كريم',
      lastNameAr: 'مسعودي',
      roleId: nutritionistRole.id,
    },
  });

  const receptionUser = await prisma.user.upsert({
    where: { email: 'reception@nafas-clinic.com' },
    update: {},
    create: {
      email: 'reception@nafas-clinic.com',
      phone: '+213550000004',
      passwordHash: hashedPassword,
      firstName: 'Sara',
      lastName: 'Hamidi',
      firstNameAr: 'سارة',
      lastNameAr: 'حميدي',
      roleId: receptionistRole.id,
    },
  });
  console.log('✅ Staff users created');

  // ─── Specialists ──────────────────────────────────
  const specialist1 = await prisma.specialist.upsert({
    where: { userId: drUser.id },
    update: {},
    create: {
      userId: drUser.id,
      title: 'أخصائية تغذية علاجية',
      titleEn: 'Clinical Nutritionist',
      titleFr: 'Nutritionniste clinique',
      qualifications: JSON.stringify(['ماجستير في التغذية العلاجية', 'عضو الجمعية الجزائرية للتغذية']),
      bioAr: 'أخصائية تغذية علاجية مع خبرة 8 سنوات في إدارة الوزن والتغذية الرياضية.',
      bio: 'Clinical nutritionist with 8 years of experience in weight management and sports nutrition.',
      languages: JSON.stringify(['ar', 'fr', 'en']),
      isAccepting: true,
    },
  });

  const specialist2 = await prisma.specialist.upsert({
    where: { userId: drUser2.id },
    update: {},
    create: {
      userId: drUser2.id,
      title: 'أخصائي تغذية رياضية',
      titleEn: 'Sports Nutritionist',
      titleFr: 'Nutritionniste sportif',
      qualifications: JSON.stringify(['بكالوريوس في علوم التغذية', 'شهادة في التغذية الرياضية']),
      bioAr: 'أخصائي تغذية رياضية متخصص في بناء الكتلة العضلية وتحسين الأداء الرياضي.',
      bio: 'Sports nutrition specialist focused on muscle building and athletic performance.',
      languages: JSON.stringify(['ar', 'fr']),
      isAccepting: true,
    },
  });
  console.log('✅ Specialists created');

  // ─── Services ─────────────────────────────────────
  const servicesData = [
    {
      slug: 'weight-loss',
      name: 'Weight Management',
      nameAr: 'إدارة الوزن',
      descriptionAr: 'تقييم شامل، خطة غذائية شخصية، ومتابعة مستمرة لتحقيق وزنك المثالي.',
      description: 'Comprehensive assessment, personalized nutrition plan, and ongoing follow-up.',
      icon: 'scale',
      durationMinutes: 45,
      sortOrder: 1,
    },
    {
      slug: 'healthy-weight-gain',
      name: 'Healthy Weight Gain',
      nameAr: 'زيادة الوزن الصحية',
      descriptionAr: 'برنامج متكامل لزيادة الوزن بطريقة صحية ومتوازنة.',
      description: 'Structured program for healthy and balanced weight gain.',
      icon: 'trending-up',
      durationMinutes: 45,
      sortOrder: 2,
    },
    {
      slug: 'sports-nutrition',
      name: 'Sports Nutrition',
      nameAr: 'التغذية الرياضية',
      descriptionAr: 'تغذية مخصصة للرياضيين، بناء العضلات، وتحسين الأداء.',
      description: 'Nutrition tailored for athletes, muscle building, and performance.',
      icon: 'dumbbell',
      durationMinutes: 45,
      sortOrder: 3,
    },
    {
      slug: 'clinical-nutrition',
      name: 'Clinical Nutrition',
      nameAr: 'التغذية العلاجية',
      descriptionAr: 'تغذية متخصصة ضمن المسارات التي تعتمدها العيادة.',
      description: 'Specialized nutrition for clinical conditions within clinic scope.',
      icon: 'heart-pulse',
      durationMinutes: 60,
      sortOrder: 4,
    },
    {
      slug: 'child-nutrition',
      name: 'Child Nutrition',
      nameAr: 'تغذية الأطفال',
      descriptionAr: 'تقييم النمو وتنظيم التغذية للأطفال والمراهقين.',
      description: 'Growth assessment and nutrition planning for children and teens.',
      icon: 'baby',
      durationMinutes: 45,
      sortOrder: 5,
    },
    {
      slug: 'lifestyle-coaching',
      name: 'Lifestyle Coaching',
      nameAr: 'تعديل نمط الحياة',
      descriptionAr: 'تحسين العادات الغذائية ونمط الحياة بشكل مستدام.',
      description: 'Sustainable improvement of eating habits and lifestyle.',
      icon: 'leaf',
      durationMinutes: 30,
      sortOrder: 6,
    },
  ];

  const services = await Promise.all(
    servicesData.map((s) =>
      prisma.service.upsert({
        where: { slug: s.slug },
        update: {},
        create: s,
      })
    )
  );

  // Link specialists to services
  for (const service of services) {
    await prisma.specialistService.upsert({
      where: { specialistId_serviceId: { specialistId: specialist1.id, serviceId: service.id } },
      update: {},
      create: { specialistId: specialist1.id, serviceId: service.id },
    });
    // Specialist 2 handles sports nutrition and weight management
    if (['weight-loss', 'sports-nutrition', 'healthy-weight-gain'].includes(service.slug)) {
      await prisma.specialistService.upsert({
        where: { specialistId_serviceId: { specialistId: specialist2.id, serviceId: service.id } },
        update: {},
        create: { specialistId: specialist2.id, serviceId: service.id },
      });
    }
  }
  console.log('✅ Services created & linked');

  // ─── Availability ─────────────────────────────────
  // Dr. Lina: Sunday-Thursday 09:00-17:00
  for (let day = 0; day <= 4; day++) {
    await prisma.availability.create({
      data: {
        specialistId: specialist1.id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: 30,
        bufferMinutes: 5,
        branchId: mainBranch.id,
      },
    });
  }

  // Dr. Karim: Sunday-Wednesday 10:00-16:00
  for (let day = 0; day <= 3; day++) {
    await prisma.availability.create({
      data: {
        specialistId: specialist2.id,
        dayOfWeek: day,
        startTime: '10:00',
        endTime: '16:00',
        slotDuration: 30,
        bufferMinutes: 5,
        branchId: mainBranch.id,
      },
    });
  }
  console.log('✅ Availability schedules created');

  // ─── Measurement Types ────────────────────────────
  const measurementTypes = [
    { code: 'weight', name: 'Weight', nameAr: 'الوزن', unit: 'kg', sortOrder: 1 },
    { code: 'height', name: 'Height', nameAr: 'الطول', unit: 'cm', sortOrder: 2 },
    { code: 'bmi', name: 'BMI', nameAr: 'مؤشر كتلة الجسم', unit: 'kg/m²', sortOrder: 3 },
    { code: 'body_fat', name: 'Body Fat', nameAr: 'نسبة الدهون', unit: '%', sortOrder: 4 },
    { code: 'muscle_mass', name: 'Muscle Mass', nameAr: 'الكتلة العضلية', unit: 'kg', sortOrder: 5 },
    { code: 'visceral_fat', name: 'Visceral Fat', nameAr: 'الدهون الحشوية', unit: 'level', sortOrder: 6 },
    { code: 'body_water', name: 'Body Water', nameAr: 'نسبة الماء', unit: '%', sortOrder: 7 },
    { code: 'waist', name: 'Waist', nameAr: 'محيط الخصر', unit: 'cm', sortOrder: 8 },
    { code: 'hip', name: 'Hip', nameAr: 'محيط الورك', unit: 'cm', sortOrder: 9 },
    { code: 'chest', name: 'Chest', nameAr: 'محيط الصدر', unit: 'cm', sortOrder: 10 },
    { code: 'arm', name: 'Arm', nameAr: 'محيط الذراع', unit: 'cm', sortOrder: 11 },
    { code: 'thigh', name: 'Thigh', nameAr: 'محيط الفخذ', unit: 'cm', sortOrder: 12 },
  ];

  await Promise.all(
    measurementTypes.map((mt) =>
      prisma.measurementType.upsert({
        where: { code: mt.code },
        update: {},
        create: mt,
      })
    )
  );
  console.log('✅ Measurement types created');

  // ─── Food Categories ──────────────────────────────
  const foodCategories = [
    { name: 'Protein', nameAr: 'بروتين', icon: 'beef', sortOrder: 1 },
    { name: 'Carbohydrates', nameAr: 'كربوهيدرات', icon: 'wheat', sortOrder: 2 },
    { name: 'Vegetables', nameAr: 'خضروات', icon: 'carrot', sortOrder: 3 },
    { name: 'Fruits', nameAr: 'فواكه', icon: 'apple', sortOrder: 4 },
    { name: 'Dairy', nameAr: 'ألبان', icon: 'milk', sortOrder: 5 },
    { name: 'Healthy Fats', nameAr: 'دهون صحية', icon: 'droplet', sortOrder: 6 },
    { name: 'Drinks', nameAr: 'مشروبات', icon: 'cup-soda', sortOrder: 7 },
    { name: 'Snacks', nameAr: 'وجبات خفيفة', icon: 'cookie', sortOrder: 8 },
    { name: 'Local Foods', nameAr: 'أطعمة محلية', icon: 'chef-hat', sortOrder: 9 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of foodCategories) {
    const created = await prisma.foodCategory.create({ data: cat });
    createdCategories[cat.name] = created.id;
  }
  console.log('✅ Food categories created');

  // ─── Food Library (Sample with Algerian Foods) ────
  const foodsData = [
    // Protein
    { name: 'Chicken Breast', nameAr: 'صدر دجاج', categoryId: createdCategories['Protein'], servingSize: 100, servingUnit: 'g', calories: 165, protein: 31, carbohydrates: 0, fat: 3.6, fiber: 0 },
    { name: 'Eggs', nameAr: 'بيض', categoryId: createdCategories['Protein'], servingSize: 50, servingUnit: 'g', calories: 78, protein: 6, carbohydrates: 0.6, fat: 5, fiber: 0 },
    { name: 'Tuna (canned)', nameAr: 'تونة معلبة', categoryId: createdCategories['Protein'], servingSize: 100, servingUnit: 'g', calories: 116, protein: 26, carbohydrates: 0, fat: 1, fiber: 0 },
    { name: 'Beef (lean)', nameAr: 'لحم بقر (قليل الدهن)', categoryId: createdCategories['Protein'], servingSize: 100, servingUnit: 'g', calories: 250, protein: 26, carbohydrates: 0, fat: 15, fiber: 0 },
    { name: 'Sardines', nameAr: 'سردين', categoryId: createdCategories['Protein'], servingSize: 100, servingUnit: 'g', calories: 208, protein: 25, carbohydrates: 0, fat: 11, fiber: 0 },
    { name: 'Lentils (cooked)', nameAr: 'عدس مطبوخ', categoryId: createdCategories['Protein'], servingSize: 100, servingUnit: 'g', calories: 116, protein: 9, carbohydrates: 20, fat: 0.4, fiber: 8, isLocal: true },

    // Carbohydrates
    { name: 'White Rice (cooked)', nameAr: 'أرز أبيض مطبوخ', categoryId: createdCategories['Carbohydrates'], servingSize: 100, servingUnit: 'g', calories: 130, protein: 2.7, carbohydrates: 28, fat: 0.3, fiber: 0.4 },
    { name: 'Whole Wheat Bread', nameAr: 'خبز قمح كامل', categoryId: createdCategories['Carbohydrates'], servingSize: 30, servingUnit: 'g', calories: 80, protein: 3, carbohydrates: 14, fat: 1, fiber: 2 },
    { name: 'Oats', nameAr: 'شوفان', categoryId: createdCategories['Carbohydrates'], servingSize: 40, servingUnit: 'g', calories: 150, protein: 5, carbohydrates: 27, fat: 2.5, fiber: 4 },
    { name: 'Pasta (cooked)', nameAr: 'معكرونة مطبوخة', categoryId: createdCategories['Carbohydrates'], servingSize: 100, servingUnit: 'g', calories: 131, protein: 5, carbohydrates: 25, fat: 1.1, fiber: 1.8 },
    { name: 'Potato (boiled)', nameAr: 'بطاطا مسلوقة', categoryId: createdCategories['Carbohydrates'], servingSize: 100, servingUnit: 'g', calories: 87, protein: 1.9, carbohydrates: 20, fat: 0.1, fiber: 1.8 },

    // Vegetables
    { name: 'Tomato', nameAr: 'طماطم', categoryId: createdCategories['Vegetables'], servingSize: 100, servingUnit: 'g', calories: 18, protein: 0.9, carbohydrates: 3.9, fat: 0.2, fiber: 1.2 },
    { name: 'Cucumber', nameAr: 'خيار', categoryId: createdCategories['Vegetables'], servingSize: 100, servingUnit: 'g', calories: 15, protein: 0.7, carbohydrates: 3.6, fat: 0.1, fiber: 0.5 },
    { name: 'Spinach', nameAr: 'سبانخ', categoryId: createdCategories['Vegetables'], servingSize: 100, servingUnit: 'g', calories: 23, protein: 2.9, carbohydrates: 3.6, fat: 0.4, fiber: 2.2 },
    { name: 'Zucchini', nameAr: 'كوسة', categoryId: createdCategories['Vegetables'], servingSize: 100, servingUnit: 'g', calories: 17, protein: 1.2, carbohydrates: 3.1, fat: 0.3, fiber: 1 },

    // Fruits
    { name: 'Banana', nameAr: 'موز', categoryId: createdCategories['Fruits'], servingSize: 120, servingUnit: 'g', calories: 105, protein: 1.3, carbohydrates: 27, fat: 0.4, fiber: 3.1 },
    { name: 'Apple', nameAr: 'تفاح', categoryId: createdCategories['Fruits'], servingSize: 150, servingUnit: 'g', calories: 78, protein: 0.4, carbohydrates: 21, fat: 0.2, fiber: 3.6 },
    { name: 'Orange', nameAr: 'برتقال', categoryId: createdCategories['Fruits'], servingSize: 130, servingUnit: 'g', calories: 62, protein: 1.2, carbohydrates: 15, fat: 0.2, fiber: 3.1 },
    { name: 'Dates', nameAr: 'تمر', categoryId: createdCategories['Fruits'], servingSize: 25, servingUnit: 'g', calories: 70, protein: 0.5, carbohydrates: 18, fat: 0, fiber: 1.6, isLocal: true },

    // Dairy
    { name: 'Yogurt (plain)', nameAr: 'ياغورت طبيعي', categoryId: createdCategories['Dairy'], servingSize: 125, servingUnit: 'ml', calories: 63, protein: 5, carbohydrates: 7, fat: 1.5, fiber: 0 },
    { name: 'Lben (buttermilk)', nameAr: 'لبن', categoryId: createdCategories['Dairy'], servingSize: 200, servingUnit: 'ml', calories: 80, protein: 6, carbohydrates: 9, fat: 2, fiber: 0, isLocal: true },
    { name: 'White Cheese', nameAr: 'جبن أبيض', categoryId: createdCategories['Dairy'], servingSize: 30, servingUnit: 'g', calories: 75, protein: 5, carbohydrates: 1, fat: 6, fiber: 0 },

    // Healthy Fats
    { name: 'Olive Oil', nameAr: 'زيت زيتون', categoryId: createdCategories['Healthy Fats'], servingSize: 15, servingUnit: 'ml', calories: 119, protein: 0, carbohydrates: 0, fat: 14, fiber: 0 },
    { name: 'Almonds', nameAr: 'لوز', categoryId: createdCategories['Healthy Fats'], servingSize: 30, servingUnit: 'g', calories: 170, protein: 6, carbohydrates: 6, fat: 15, fiber: 3.5 },
    { name: 'Avocado', nameAr: 'أفوكادو', categoryId: createdCategories['Healthy Fats'], servingSize: 100, servingUnit: 'g', calories: 160, protein: 2, carbohydrates: 9, fat: 15, fiber: 7 },

    // Algerian Local Foods
    { name: 'Couscous', nameAr: 'كسكس', categoryId: createdCategories['Local Foods'], servingSize: 150, servingUnit: 'g', calories: 230, protein: 6, carbohydrates: 45, fat: 1.5, fiber: 2, isLocal: true },
    { name: 'Chakhchoukha', nameAr: 'شخشوخة', categoryId: createdCategories['Local Foods'], servingSize: 200, servingUnit: 'g', calories: 310, protein: 12, carbohydrates: 40, fat: 10, fiber: 3, isLocal: true },
    { name: 'Rechta', nameAr: 'رشتة', categoryId: createdCategories['Local Foods'], servingSize: 150, servingUnit: 'g', calories: 220, protein: 7, carbohydrates: 38, fat: 4, fiber: 2, isLocal: true },
    { name: 'Khobz Eddar', nameAr: 'خبز الدار', categoryId: createdCategories['Local Foods'], servingSize: 100, servingUnit: 'g', calories: 260, protein: 8, carbohydrates: 50, fat: 2, fiber: 3, isLocal: true },
    { name: 'Matloue', nameAr: 'المطلوع', categoryId: createdCategories['Local Foods'], servingSize: 100, servingUnit: 'g', calories: 275, protein: 7, carbohydrates: 52, fat: 3, fiber: 2.5, isLocal: true },
    { name: 'Chorba Frik', nameAr: 'شوربة فريك', categoryId: createdCategories['Local Foods'], servingSize: 250, servingUnit: 'ml', calories: 150, protein: 10, carbohydrates: 20, fat: 3, fiber: 4, isLocal: true },
    { name: 'Loubia (White Beans)', nameAr: 'لوبيا', categoryId: createdCategories['Local Foods'], servingSize: 150, servingUnit: 'g', calories: 180, protein: 12, carbohydrates: 30, fat: 1, fiber: 8, isLocal: true },
    { name: 'Bourek', nameAr: 'بوراك', categoryId: createdCategories['Local Foods'], servingSize: 80, servingUnit: 'g', calories: 220, protein: 8, carbohydrates: 18, fat: 13, fiber: 1, isLocal: true },
  ];

  await Promise.all(
    foodsData.map((f) =>
      prisma.food.create({ data: { ...f, isVerified: false } })
    )
  );
  console.log('✅ Food library seeded (including Algerian local foods)');

  // ─── Demo Patient ─────────────────────────────────
  const patientUser = await prisma.user.upsert({
    where: { email: 'ahmed.b@example.com' },
    update: {},
    create: {
      email: 'ahmed.b@example.com',
      phone: '+213660000001',
      passwordHash: hashedPassword,
      firstName: 'Ahmed',
      lastName: 'Benaouda',
      firstNameAr: 'أحمد',
      lastNameAr: 'بن عودة',
      roleId: patientRole.id,
    },
  });

  const patient = await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      patientNumber: 'P-001',
      dateOfBirth: new Date('1994-03-15'),
      gender: 'MALE',
      occupation: 'Software Engineer',
      workNature: 'SEDENTARY',
      referralSource: 'instagram',
      branchId: mainBranch.id,
    },
  });

  await prisma.patientProfile.upsert({
    where: { patientId: patient.id },
    update: {},
    create: {
      patientId: patient.id,
      sleepHours: 7,
      wakeUpTime: '07:00',
      activityLevel: 'LIGHTLY_ACTIVE',
      weeklyTrainings: 3,
      dailyWaterLiters: 1.5,
      mealsPerDay: 3,
      preferredFoods: JSON.stringify(['دجاج', 'أرز', 'سلطة']),
      dislikedFoods: JSON.stringify(['كبد', 'فلفل حار']),
      foodAllergies: JSON.stringify([]),
      eatingOutFrequency: '2-3 times per week',
    },
  });

  await prisma.patientGoal.create({
    data: {
      patientId: patient.id,
      goalType: 'WEIGHT_LOSS',
      targetWeight: 78,
      description: 'Fat loss with muscle preservation',
    },
  });
  console.log('✅ Demo patient created');

  // ─── Demo Measurements ────────────────────────────
  const weightType = await prisma.measurementType.findUnique({ where: { code: 'weight' } });
  const bodyFatType = await prisma.measurementType.findUnique({ where: { code: 'body_fat' } });
  const muscleMassType = await prisma.measurementType.findUnique({ where: { code: 'muscle_mass' } });
  const waistType = await prisma.measurementType.findUnique({ where: { code: 'waist' } });
  const heightType = await prisma.measurementType.findUnique({ where: { code: 'height' } });
  const bmiType = await prisma.measurementType.findUnique({ where: { code: 'bmi' } });

  if (weightType && bodyFatType && muscleMassType && waistType && heightType && bmiType) {
    const measurementData = [
      { date: new Date('2024-06-01'), weight: 92.4, bodyFat: 28.5, muscle: 35.2, waist: 104, height: 178, bmi: 29.2 },
      { date: new Date('2024-06-15'), weight: 91.0, bodyFat: 27.8, muscle: 35.3, waist: 102, height: 178, bmi: 28.7 },
      { date: new Date('2024-07-01'), weight: 89.5, bodyFat: 27.0, muscle: 35.5, waist: 100, height: 178, bmi: 28.3 },
      { date: new Date('2024-07-15'), weight: 88.2, bodyFat: 26.2, muscle: 35.7, waist: 98, height: 178, bmi: 27.8 },
      { date: new Date('2024-08-01'), weight: 86.8, bodyFat: 25.4, muscle: 35.9, waist: 96, height: 178, bmi: 27.4 },
    ];

    for (const m of measurementData) {
      const measurement = await prisma.measurement.create({
        data: {
          patientId: patient.id,
          measuredBy: drUser.id,
          measuredAt: m.date,
        },
      });

      await prisma.measurementValue.createMany({
        data: [
          { measurementId: measurement.id, measurementTypeId: weightType.id, value: m.weight },
          { measurementId: measurement.id, measurementTypeId: bodyFatType.id, value: m.bodyFat },
          { measurementId: measurement.id, measurementTypeId: muscleMassType.id, value: m.muscle },
          { measurementId: measurement.id, measurementTypeId: waistType.id, value: m.waist },
          { measurementId: measurement.id, measurementTypeId: heightType.id, value: m.height },
          { measurementId: measurement.id, measurementTypeId: bmiType.id, value: m.bmi },
        ],
      });
    }
    console.log('✅ Demo measurements created (5 sessions)');
  }

  // ─── Packages ─────────────────────────────────────
  await prisma.package.createMany({
    data: [
      {
        name: 'Initial Assessment',
        nameAr: 'التقييم الأولي',
        descriptionAr: 'استشارة شاملة مع قياسات وتحليل غذائي وخطة شخصية.',
        features: JSON.stringify(['Consultation', 'Body measurements', 'Nutrition assessment', 'Personal plan']),
        featuresAr: JSON.stringify(['استشارة', 'قياسات الجسم', 'تقييم غذائي', 'خطة شخصية']),
        sortOrder: 1,
      },
      {
        name: 'Transformation Program',
        nameAr: 'برنامج التحول',
        descriptionAr: 'برنامج متابعة متكامل لعدة أسابيع مع جلسات متابعة منتظمة.',
        features: JSON.stringify(['Initial consultation', 'Personal plan', '8 follow-ups', 'Measurements tracking', 'Weekly check-ins']),
        featuresAr: JSON.stringify(['استشارة أولية', 'خطة شخصية', '8 متابعات', 'تتبع القياسات', 'متابعة أسبوعية']),
        followUpCount: 8,
        durationWeeks: 12,
        sortOrder: 2,
      },
      {
        name: 'Sports Nutrition',
        nameAr: 'التغذية الرياضية',
        descriptionAr: 'برنامج مخصص للرياضيين مع خطط تدريب ويوم راحة.',
        features: JSON.stringify(['Body composition', 'Nutrition strategy', 'Training/rest day plans', 'Progress monitoring']),
        featuresAr: JSON.stringify(['تحليل تركيب الجسم', 'استراتيجية التغذية', 'خطط أيام التدريب والراحة', 'مراقبة التقدم']),
        followUpCount: 6,
        durationWeeks: 8,
        sortOrder: 3,
      },
    ],
  });
  console.log('✅ Packages created');

  // ─── FAQs ─────────────────────────────────────────
  await prisma.fAQ.createMany({
    data: [
      {
        question: 'Will I get the same diet plan as everyone else?',
        questionAr: 'هل سأحصل على نفس النظام الغذائي الذي يحصل عليه الجميع؟',
        answer: 'No. Your plan is customized based on your assessment, goals, routine, and preferences.',
        answerAr: 'لا. الخطة يتم تخصيصها حسب تقييمك، هدفك، روتينك، وتفضيلاتك.',
        sortOrder: 1,
      },
      {
        question: 'How long is the first consultation?',
        questionAr: 'كم تستغرق الاستشارة الأولى؟',
        answer: 'The clinic determines the actual duration based on its workflow.',
        answerAr: 'تحدد العيادة المدة الفعلية حسب طريقة عملها.',
        sortOrder: 2,
      },
      {
        question: 'Do I need lab tests?',
        questionAr: 'هل أحتاج تحاليل؟',
        answer: 'The specialist determines this based on your case and their professional scope.',
        answerAr: 'يحدد المختص ذلك حسب الحالة وضمن صلاحياته المهنية.',
        sortOrder: 3,
      },
      {
        question: 'Is online follow-up available?',
        questionAr: 'هل توجد متابعة Online؟',
        answer: 'The clinic can activate online consultations if the service is appropriate and permitted.',
        answerAr: 'يمكن للعيادة تفعيل الاستشارات عبر الإنترنت إذا كانت الخدمة مناسبة ومسموحة.',
        sortOrder: 4,
      },
      {
        question: 'How does the follow-up work?',
        questionAr: 'كيف تتم المتابعة؟',
        answer: 'Each follow-up includes new measurements, comparison with previous visit, adherence evaluation, and plan adjustments.',
        answerAr: 'كل متابعة تتضمن قياسات جديدة، مقارنة بالزيارة السابقة، تقييم الالتزام، وتعديل الخطة.',
        sortOrder: 5,
      },
    ],
  });
  console.log('✅ FAQs created');

  // ─── Lead Sources ─────────────────────────────────
  await prisma.leadSource.createMany({
    data: [
      { name: 'instagram', nameAr: 'إنستغرام' },
      { name: 'facebook', nameAr: 'فيسبوك' },
      { name: 'google', nameAr: 'جوجل' },
      { name: 'website', nameAr: 'الموقع' },
      { name: 'referral', nameAr: 'توصية' },
      { name: 'walk_in', nameAr: 'زيارة مباشرة' },
      { name: 'other', nameAr: 'أخرى' },
    ],
  });
  console.log('✅ Lead sources created');

  // ─── Summary ──────────────────────────────────────
  console.log('\n══════════════════════════════════════');
  console.log('🎉 Seed completed successfully!');
  console.log('══════════════════════════════════════');
  console.log('\nDemo Accounts:');
  console.log('  Admin:        admin@nafas-clinic.com');
  console.log('  Nutritionist: dr.lina@nafas-clinic.com');
  console.log('  Nutritionist: dr.karim@nafas-clinic.com');
  console.log('  Reception:    reception@nafas-clinic.com');
  console.log('  Patient:      ahmed.b@example.com');
  console.log('  Password:     NafasDemo2024!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
