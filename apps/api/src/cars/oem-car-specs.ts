/**
 * مواصفات مؤكدة من بيانات الشركات المصنّعة (كتالوجات / بيانات رسمية شائعة).
 * عند التعارض يُفضَّل دائماً هذا الملف على التخمين.
 * cycles: WLTP أوروبا | EPA أمريكا | CLTC الصين | JC08/WLTC اليابان
 */

export type OemTrimSpec = {
  name: string;
  aliases?: string[];
  fuelType: 'electric' | 'hybrid' | 'petrol' | 'diesel';
  transmission: 'auto' | 'manual' | 'cvt';
  bodyType: 'sedan' | 'suv' | 'hatchback' | 'coupe' | 'pickup' | 'van' | 'other';
  seats: number;
  /** نص المحرك/البطارية كما يُعرض للعميل */
  engine: string;
  wheelSize?: string;
  warranty?: string;
  /** مدى رسمي مع دورة القياس */
  rangeKm?: { value: number; cycle: 'WLTP' | 'EPA' | 'CLTC' | 'JC08' };
  batteryKwh?: number;
  powerHp?: number;
  powerKw?: number;
  chargeDcKw?: number;
  drivetrain?: 'RWD' | 'FWD' | 'AWD' | '4WD';
  /** مميزات مذكورة رسمياً / قياسية في الفئة */
  highlights: string[];
  /** مصدر مختصر */
  source: string;
};

export type OemModelSpec = {
  make: string;
  makeAliases?: string[];
  model: string;
  modelAliases?: string[];
  /** سنوات الإنتاج/الطرح التي تنطبق عليها المواصفات */
  years: number[];
  trims: OemTrimSpec[];
};

export const OEM_CAR_SPECS: OemModelSpec[] = [
  // ── Tesla ──────────────────────────────────────────────
  {
    make: 'Tesla',
    model: 'Model 3',
    modelAliases: ['model 3', 'موديل 3'],
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range RWD',
        aliases: ['Long Range', 'LR', 'RWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'محرك كهربائي خلفي — بطارية Long Range',
        wheelSize: '18 إنش',
        warranty: 'ضمان أساسي 4 سنوات / 80,000 كم — بطارية ووحدة الدفع 8 سنوات',
        rangeKm: { value: 629, cycle: 'WLTP' },
        powerHp: 321,
        drivetrain: 'RWD',
        chargeDcKw: 250,
        highlights: ['Autopilot', 'شحن فائق عبر Supercharger', 'سقف زجاجي', 'تحديثات برمجية OTA'],
        source: 'Tesla — Model 3 Long Range (أوروبا / مواصفات WLTP)',
      },
      {
        name: 'Performance',
        aliases: ['Plaid', 'Performance AWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'دفع رباعي كهربائي — فئة Performance',
        wheelSize: '20 إنش',
        warranty: 'ضمان أساسي 4 سنوات / 80,000 كم — بطارية ووحدة الدفع 8 سنوات',
        rangeKm: { value: 528, cycle: 'WLTP' },
        powerHp: 460,
        drivetrain: 'AWD',
        chargeDcKw: 250,
        highlights: ['أداء Performance', 'هيكل رياضي', 'Autopilot', 'شحن Supercharger'],
        source: 'Tesla — Model 3 Performance (WLTP)',
      },
    ],
  },
  {
    make: 'Tesla',
    model: 'Model Y',
    modelAliases: ['model y', 'موديل Y'],
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range AWD',
        aliases: ['Long Range', 'LR AWD', 'AWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'دفع رباعي كهربائي — Long Range',
        wheelSize: '19 إنش',
        warranty: 'ضمان أساسي 4 سنوات / 80,000 كم — بطارية ووحدة الدفع 8 سنوات',
        rangeKm: { value: 600, cycle: 'WLTP' },
        powerHp: 476,
        drivetrain: 'AWD',
        chargeDcKw: 250,
        highlights: ['مساحة عائلية', 'فتحة خلفية واسعة', 'Autopilot', 'تحديثات OTA'],
        source: 'Tesla — Model Y Long Range AWD (WLTP)',
      },
    ],
  },
  {
    make: 'Tesla',
    model: 'Model S',
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Plaid',
        aliases: ['Plaid', 'Long Range'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'ثلاث محركات كهربائية — Plaid',
        wheelSize: '19 إنش',
        warranty: 'ضمان أساسي 4 سنوات — بطارية ووحدة الدفع 8 سنوات',
        rangeKm: { value: 634, cycle: 'EPA' },
        powerHp: 1020,
        drivetrain: 'AWD',
        chargeDcKw: 250,
        highlights: ['أداء Plaid', 'يوك ستيرينغ (حسب السوق)', 'شاشة خلفية', 'OTA'],
        source: 'Tesla — Model S Plaid (EPA)',
      },
    ],
  },
  {
    make: 'Tesla',
    model: 'Model X',
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Plaid',
        aliases: ['Plaid', 'Long Range'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 6,
        engine: 'ثلاث محركات كهربائية — Plaid',
        wheelSize: '20 إنش',
        warranty: 'ضمان أساسي 4 سنوات — بطارية ووحدة الدفع 8 سنوات',
        rangeKm: { value: 543, cycle: 'EPA' },
        powerHp: 1020,
        drivetrain: 'AWD',
        chargeDcKw: 250,
        highlights: ['أبواب جناح الصقر', 'حتى 6–7 مقاعد حسب التجهيز', 'Autopilot', 'OTA'],
        source: 'Tesla — Model X Plaid (EPA)',
      },
    ],
  },

  // ── Hyundai ────────────────────────────────────────────
  {
    make: 'Hyundai',
    model: 'Ioniq 5',
    modelAliases: ['ioniq5', 'IONIQ 5'],
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range AWD',
        aliases: ['Ultimate', 'Long Range', 'AWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية 77.4 كيلوواط.س — دفع رباعي',
        wheelSize: '20 إنش',
        warranty: 'ضمان الوكالة — بطارية وفق سياسة هيونداي (عادة 8 سنوات)',
        rangeKm: { value: 454, cycle: 'WLTP' },
        batteryKwh: 77.4,
        powerHp: 325,
        powerKw: 239,
        drivetrain: 'AWD',
        chargeDcKw: 220,
        highlights: ['منصة E-GMP 800 فولت', 'شحن سريع جداً', 'V2L', 'مساحة داخلية واسعة'],
        source: 'Hyundai — IONIQ 5 Long Range AWD (WLTP / E-GMP)',
      },
      {
        name: 'Long Range RWD',
        aliases: ['RWD', '2WD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية 77.4 كيلوواط.س — دفع خلفي',
        wheelSize: '19 إنش',
        warranty: 'ضمان الوكالة — بطارية وفق سياسة هيونداي',
        rangeKm: { value: 507, cycle: 'WLTP' },
        batteryKwh: 77.4,
        powerHp: 217,
        drivetrain: 'RWD',
        chargeDcKw: 220,
        highlights: ['منصة 800 فولت', 'شحن فائق', 'V2L', 'ADAS'],
        source: 'Hyundai — IONIQ 5 Long Range RWD (WLTP)',
      },
    ],
  },
  {
    make: 'Hyundai',
    model: 'Ioniq 6',
    modelAliases: ['ioniq6', 'IONIQ 6'],
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range RWD',
        aliases: ['Ultimate', 'Long Range', 'RWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'بطارية 77.4 كيلوواط.س — دفع خلفي',
        wheelSize: '18 إنش',
        warranty: 'ضمان الوكالة — بطارية وفق سياسة هيونداي',
        rangeKm: { value: 614, cycle: 'WLTP' },
        batteryKwh: 77.4,
        powerHp: 225,
        drivetrain: 'RWD',
        chargeDcKw: 220,
        highlights: ['معامل سحب منخفض', 'منصة 800 فولت', 'شحن سريع', 'مقصورة رقمية'],
        source: 'Hyundai — IONIQ 6 Long Range RWD (WLTP)',
      },
    ],
  },

  // ── Kia ────────────────────────────────────────────────
  {
    make: 'Kia',
    model: 'EV6',
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range AWD',
        aliases: ['GT-Line', 'Long Range', 'AWD'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية 77.4 كيلوواط.س — دفع رباعي',
        wheelSize: '19 إنش',
        warranty: 'ضمان الوكالة — بطارية وفق سياسة كيا',
        rangeKm: { value: 506, cycle: 'WLTP' },
        batteryKwh: 77.4,
        powerHp: 325,
        drivetrain: 'AWD',
        chargeDcKw: 240,
        highlights: ['منصة E-GMP 800 فولت', 'تصميم رياضي', 'شحن فائق', 'ADAS'],
        source: 'Kia — EV6 Long Range AWD (WLTP)',
      },
    ],
  },
  {
    make: 'Kia',
    model: 'EV9',
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Long Range AWD',
        aliases: ['GT-Line', 'Long Range'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 7,
        engine: 'بطارية 99.8 كيلوواط.س — دفع رباعي',
        wheelSize: '21 إنش',
        warranty: 'ضمان الوكالة — بطارية وفق سياسة كيا',
        rangeKm: { value: 505, cycle: 'WLTP' },
        batteryKwh: 99.8,
        powerHp: 384,
        drivetrain: 'AWD',
        chargeDcKw: 210,
        highlights: ['7 مقاعد', 'منصة 800 فولت', 'مساحة عائلية كبيرة', 'ADAS متقدم'],
        source: 'Kia — EV9 Long Range AWD (WLTP)',
      },
    ],
  },

  // ── BYD ────────────────────────────────────────────────
  {
    make: 'BYD',
    model: 'Atto 3',
    modelAliases: ['atto3', 'Yuan Plus', 'يوان بلس'],
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Extended Range',
        aliases: ['Design', 'Comfort', 'Extended'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'Blade Battery 60.5 كيلوواط.س',
        wheelSize: '18 إنش',
        warranty: 'ضمان الوكالة — بطارية Blade وفق سياسة BYD',
        rangeKm: { value: 420, cycle: 'WLTP' },
        batteryKwh: 60.5,
        powerHp: 201,
        powerKw: 150,
        drivetrain: 'FWD',
        chargeDcKw: 88,
        highlights: ['Blade Battery', 'ضمان بطارية طويل', 'شاشة دوّارة', 'أنظمة سلامة'],
        source: 'BYD — Atto 3 / Yuan Plus (WLTP)',
      },
    ],
  },
  {
    make: 'BYD',
    model: 'Seal',
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Excellence AWD',
        aliases: ['AWD', 'Excellence', 'Performance'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'Blade Battery 82.5 كيلوواط.س — دفع رباعي',
        wheelSize: '19 إنش',
        warranty: 'ضمان الوكالة — بطارية Blade وفق سياسة BYD',
        rangeKm: { value: 520, cycle: 'WLTP' },
        batteryKwh: 82.5,
        powerHp: 523,
        drivetrain: 'AWD',
        chargeDcKw: 150,
        highlights: ['Blade Battery', 'دفع رباعي', 'تصميم رياضي', 'CTB هيكل'],
        source: 'BYD — Seal Excellence AWD (WLTP)',
      },
      {
        name: 'Design',
        aliases: ['RWD', 'Comfort'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'Blade Battery 82.5 كيلوواط.س — دفع خلفي',
        wheelSize: '19 إنش',
        warranty: 'ضمان الوكالة — بطارية Blade وفق سياسة BYD',
        rangeKm: { value: 570, cycle: 'WLTP' },
        batteryKwh: 82.5,
        powerHp: 308,
        drivetrain: 'RWD',
        chargeDcKw: 150,
        highlights: ['Blade Battery', 'مدى WLTP مرتفع', 'مقصورة رقمية', 'ADAS'],
        source: 'BYD — Seal Design RWD (WLTP)',
      },
    ],
  },
  {
    make: 'BYD',
    model: 'Han',
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'EV Flagship',
        aliases: ['Flagship', 'AWD', 'EV'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'Blade Battery — فئة Han EV',
        wheelSize: '19 إنش',
        warranty: 'ضمان الوكالة — بطارية Blade وفق سياسة BYD',
        rangeKm: { value: 521, cycle: 'CLTC' },
        batteryKwh: 85.4,
        powerHp: 509,
        drivetrain: 'AWD',
        highlights: ['مقصورة فاخرة', 'Blade Battery', 'هدوء فائق', 'ADAS'],
        source: 'BYD — Han EV (CLTC — سوق الصين/تصدير)',
      },
    ],
  },

  // ── BMW ────────────────────────────────────────────────
  {
    make: 'BMW',
    model: 'iX',
    modelAliases: ['ix', 'iX xDrive50'],
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'xDrive50',
        aliases: ['50', 'xDrive50'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية ~111.5 كيلوواط.س صافي — xDrive',
        wheelSize: '21 إنش',
        warranty: 'ضمان BMW — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 516, cycle: 'WLTP' },
        batteryKwh: 111.5,
        powerHp: 523,
        drivetrain: 'AWD',
        chargeDcKw: 195,
        highlights: ['دفع رباعي كهربائي', 'مقصورة فاخرة', 'شحن سريع', 'صوت Bowers & Wilkins (حسب التجهيز)'],
        source: 'BMW — iX xDrive50 (WLTP)',
      },
      {
        name: 'M60',
        aliases: ['M50', 'M60'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'فئة M — دفع رباعي كهربائي عالي الأداء',
        wheelSize: '22 إنش',
        warranty: 'ضمان BMW — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 476, cycle: 'WLTP' },
        powerHp: 619,
        drivetrain: 'AWD',
        chargeDcKw: 195,
        highlights: ['شخصية M', 'تسارع حاد', 'شاسيه رياضي', 'شحن سريع'],
        source: 'BMW — iX M60 (WLTP)',
      },
    ],
  },
  {
    make: 'BMW',
    model: 'i4',
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'eDrive40',
        aliases: ['40', 'eDrive40'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'بطارية ~83.9 كيلوواط.س — دفع خلفي',
        wheelSize: '18 إنش',
        warranty: 'ضمان BMW — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 590, cycle: 'WLTP' },
        batteryKwh: 83.9,
        powerHp: 340,
        drivetrain: 'RWD',
        chargeDcKw: 205,
        highlights: ['Gran Coupé كهربائية', 'مدى WLTP قوي', 'قيادة BMW', 'شحن سريع'],
        source: 'BMW — i4 eDrive40 (WLTP)',
      },
    ],
  },

  // ── Mercedes ───────────────────────────────────────────
  {
    make: 'Mercedes-Benz',
    makeAliases: ['Mercedes', 'مرسيدس'],
    model: 'EQE',
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: '350+',
        aliases: ['350', '350+'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'بطارية ~90.6 كيلوواط.س — EQE 350+',
        wheelSize: '19 إنش',
        warranty: 'ضمان مرسيدس — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 639, cycle: 'WLTP' },
        batteryKwh: 90.6,
        powerHp: 292,
        drivetrain: 'RWD',
        chargeDcKw: 170,
        highlights: ['تصميم EQ', 'هدوء فائق', 'شاشات متصلة', 'مساعدات قيادة'],
        source: 'Mercedes-Benz — EQE 350+ (WLTP)',
      },
    ],
  },
  {
    make: 'Mercedes-Benz',
    makeAliases: ['Mercedes', 'مرسيدس'],
    model: 'EQS',
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: '450+',
        aliases: ['450', '450+'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'بطارية ~107.8 كيلوواط.س — EQS 450+',
        wheelSize: '20 إنش',
        warranty: 'ضمان مرسيدس — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 723, cycle: 'WLTP' },
        batteryKwh: 107.8,
        powerHp: 333,
        drivetrain: 'RWD',
        chargeDcKw: 200,
        highlights: ['Hyperscreen (حسب التجهيز)', 'مدى استثنائي', 'تعليق هوائي', 'فخامة EQ'],
        source: 'Mercedes-Benz — EQS 450+ (WLTP)',
      },
    ],
  },

  // ── Porsche ────────────────────────────────────────────
  {
    make: 'Porsche',
    model: 'Taycan',
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Turbo',
        aliases: ['Turbo', 'Turbo S'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 4,
        engine: 'منصة 800 فولت — Taycan Turbo',
        wheelSize: '20 إنش',
        warranty: 'ضمان بورشه — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 450, cycle: 'WLTP' },
        powerHp: 680,
        drivetrain: 'AWD',
        chargeDcKw: 270,
        highlights: ['منصة 800 فولت', 'أداء Turbo', 'شاسيه رياضي', 'شحن فائق'],
        source: 'Porsche — Taycan Turbo (WLTP)',
      },
    ],
  },

  // ── Audi ───────────────────────────────────────────────
  {
    make: 'Audi',
    model: 'Q8 e-tron',
    modelAliases: ['Q8 etron', 'e-tron', 'Q8 e tron'],
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: '55 quattro',
        aliases: ['quattro', '55', 'S line'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية ~106 كيلوواط.س صافي — quattro',
        wheelSize: '20 إنش',
        warranty: 'ضمان أودي — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 582, cycle: 'WLTP' },
        batteryKwh: 106,
        powerHp: 408,
        drivetrain: 'AWD',
        chargeDcKw: 170,
        highlights: ['quattro', 'مقصورة فاخرة', 'شحن سريع', 'صوت Bang & Olufsen (حسب التجهيز)'],
        source: 'Audi — Q8 e-tron 55 quattro (WLTP)',
      },
    ],
  },
  {
    make: 'Audi',
    model: 'e-tron GT',
    modelAliases: ['etron gt', 'RS e-tron GT'],
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'quattro',
        aliases: ['GT', 'quattro'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 4,
        engine: 'منصة 800 فولت — e-tron GT',
        wheelSize: '19 إنش',
        warranty: 'ضمان أودي — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 488, cycle: 'WLTP' },
        powerHp: 476,
        drivetrain: 'AWD',
        chargeDcKw: 270,
        highlights: ['تصميم جريء', 'quattro', 'شحن 800 فولت', 'أداء رياضي'],
        source: 'Audi — e-tron GT quattro (WLTP)',
      },
    ],
  },

  // ── Volkswagen ─────────────────────────────────────────
  {
    make: 'Volkswagen',
    makeAliases: ['VW', 'فولكسفاغن'],
    model: 'ID.4',
    modelAliases: ['ID4', 'id 4'],
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Pro',
        aliases: ['Pro', 'Pro Performance', '1st'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 5,
        engine: 'بطارية 77 كيلوواط.س صافي — دفع خلفي',
        wheelSize: '19 إنش',
        warranty: 'ضمان فولكسفاغن — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 520, cycle: 'WLTP' },
        batteryKwh: 77,
        powerHp: 204,
        drivetrain: 'RWD',
        chargeDcKw: 135,
        highlights: ['منصة MEB', 'مساحة عائلية', 'مدى مريح', 'تكلفة تشغيل منخفضة'],
        source: 'Volkswagen — ID.4 Pro (WLTP)',
      },
    ],
  },
  {
    make: 'Volkswagen',
    makeAliases: ['VW', 'فولكسفاغن'],
    model: 'ID.6',
    modelAliases: ['ID6', 'id 6', 'ID.6 CROZZ', 'ID.6 X'],
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'CROZZ Pro',
        aliases: ['Pro', 'CROZZ', 'Prime', 'ID.6 CROZZ'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 6,
        engine: 'بطارية ~77–84 كيلوواط.س (حسب الفئة) — منصة MEB',
        wheelSize: '20 إنش',
        warranty: 'ضمان الوكيل المحلي — بطارية وفق سياسة فولكسفاغن للصين/التصدير',
        rangeKm: { value: 615, cycle: 'CLTC' },
        batteryKwh: 84,
        powerHp: 201,
        drivetrain: 'RWD',
        chargeDcKw: 125,
        highlights: ['SUV عائلي طويل', 'منصة MEB', 'حتى 6–7 مقاعد حسب التجهيز', 'شحن DC'],
        source: 'Volkswagen Anhui / FAW-VW — ID.6 CROZZ (CLTC — مواصفات السوق الصيني)',
      },
      {
        name: 'CROZZ X',
        aliases: ['X', 'ID.6 X', 'Prime 4MOTION'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 7,
        engine: 'دفع رباعي كهربائي — بطارية كبيرة منصة MEB',
        wheelSize: '20 إنش',
        warranty: 'ضمان الوكيل المحلي — بطارية وفق سياسة المصنّع',
        rangeKm: { value: 601, cycle: 'CLTC' },
        batteryKwh: 84,
        powerHp: 302,
        drivetrain: 'AWD',
        chargeDcKw: 125,
        highlights: ['7 مقاعد', 'دفع رباعي', 'منصة MEB', 'مقصورة واسعة'],
        source: 'Volkswagen — ID.6 X (CLTC)',
      },
    ],
  },
  {
    make: 'Volkswagen',
    makeAliases: ['VW'],
    model: 'ID.3',
    modelAliases: ['ID3'],
    years: [2020, 2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Pro',
        aliases: ['Pro', 'Pro S'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'hatchback',
        seats: 5,
        engine: 'بطارية 58–77 كيلوواط.س حسب الفئة — دفع خلفي',
        wheelSize: '18 إنش',
        warranty: 'ضمان فولكسفاغن — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 426, cycle: 'WLTP' },
        batteryKwh: 58,
        powerHp: 204,
        drivetrain: 'RWD',
        chargeDcKw: 120,
        highlights: ['منصة MEB', 'هاتشباك كهربائية', 'قيادة يومية اقتصادية'],
        source: 'Volkswagen — ID.3 Pro (WLTP)',
      },
    ],
  },
  {
    make: 'Volkswagen',
    makeAliases: ['VW'],
    model: 'ID.7',
    modelAliases: ['ID7'],
    years: [2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Pro',
        aliases: ['Pro', 'Pro S'],
        fuelType: 'electric',
        transmission: 'auto',
        bodyType: 'sedan',
        seats: 5,
        engine: 'بطارية 77 كيلوواط.س صافي — دفع خلفي',
        wheelSize: '19 إنش',
        warranty: 'ضمان فولكسفاغن — بطارية عالية الجهد وفق سياسة الوكالة',
        rangeKm: { value: 615, cycle: 'WLTP' },
        batteryKwh: 77,
        powerHp: 286,
        drivetrain: 'RWD',
        chargeDcKw: 175,
        highlights: ['سيدان كهربائية طويلة المدى', 'منصة MEB+', 'مقصورة واسعة', 'شحن سريع'],
        source: 'Volkswagen — ID.7 Pro (WLTP)',
      },
    ],
  },

  // ── Toyota hybrid / petrol common ──────────────────────
  {
    make: 'Toyota',
    model: 'Camry',
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Hybrid',
        aliases: ['LE Hybrid', 'XLE Hybrid', 'هايبرد'],
        fuelType: 'hybrid',
        transmission: 'cvt',
        bodyType: 'sedan',
        seats: 5,
        engine: '2.5L Hybrid + محرك كهربائي',
        wheelSize: '17 إنش',
        warranty: 'ضمان تويوتا الوكالة — نظام الهجين وفق السياسة المحلية',
        powerHp: 208,
        drivetrain: 'FWD',
        highlights: ['نظام هجين تويوتا', 'موثوقية عالية', 'توفير وقود', 'أنظمة سلامة Toyota Safety Sense'],
        source: 'Toyota — Camry Hybrid (مواصفات أمريكا/خليج شائعة)',
      },
    ],
  },
  {
    make: 'Toyota',
    model: 'RAV4',
    years: [2021, 2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'Hybrid',
        aliases: ['Hybrid AWD', 'XLE Hybrid'],
        fuelType: 'hybrid',
        transmission: 'cvt',
        bodyType: 'suv',
        seats: 5,
        engine: '2.5L Hybrid — دفع رباعي إلكتروني',
        wheelSize: '18 إنش',
        warranty: 'ضمان تويوتا الوكالة — نظام الهجين وفق السياسة المحلية',
        powerHp: 219,
        drivetrain: 'AWD',
        highlights: ['هجين موثوق', 'AWD', 'ارتفاع مناسب', 'Safety Sense'],
        source: 'Toyota — RAV4 Hybrid (مواصفات شائعة)',
      },
    ],
  },
  {
    make: 'Toyota',
    model: 'Land Cruiser',
    modelAliases: ['لاند كروزر', 'LC300', '300'],
    years: [2022, 2023, 2024, 2025, 2026],
    trims: [
      {
        name: 'VX',
        aliases: ['VX', 'GXR', 'VXR', '300'],
        fuelType: 'petrol',
        transmission: 'auto',
        bodyType: 'suv',
        seats: 7,
        engine: '3.5L V6 توين توربو (سلسلة 300) — حسب السوق',
        wheelSize: '18 إنش',
        warranty: 'ضمان تويوتا الوكالة',
        powerHp: 409,
        drivetrain: '4WD',
        highlights: ['قدرات طرق وعرة', '7 مقاعد', 'موثوقية تويوتا', 'فئة فاخرة عملية'],
        source: 'Toyota — Land Cruiser 300 (مواصفات خليجية شائعة)',
      },
    ],
  },
];

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '')
    .trim();
}

function softIncludes(hay: string, needle: string): boolean {
  const h = norm(hay);
  const n = norm(needle);
  return !!n && (h === n || h.includes(n) || n.includes(h));
}

export type OemMatch = {
  model: OemModelSpec;
  trim: OemTrimSpec;
  year: number;
  confidence: 'exact' | 'model' | 'partial';
};

export function findOemSpec(input: {
  make: string;
  model: string;
  year: number;
  trimName?: string;
}): OemMatch | null {
  const makeQ = input.make;
  const modelQ = input.model;
  const trimQ = input.trimName?.trim();

  const candidates = OEM_CAR_SPECS.filter((m) => {
    const makeOk =
      softIncludes(m.make, makeQ) ||
      (m.makeAliases ?? []).some((a) => softIncludes(a, makeQ) || softIncludes(makeQ, a));
    if (!makeOk) return false;
    const modelOk =
      softIncludes(m.model, modelQ) ||
      (m.modelAliases ?? []).some((a) => softIncludes(a, modelQ) || softIncludes(modelQ, a));
    return modelOk;
  });

  if (!candidates.length) return null;

  // فضّل سنة ضمن النطاق، وإلا أقرب موديل
  const byYear =
    candidates.find((c) => c.years.includes(input.year)) ??
    candidates.find((c) => input.year >= Math.min(...c.years) && input.year <= Math.max(...c.years) + 1) ??
    candidates[0]!;

  let trim = byYear.trims[0]!;
  let confidence: OemMatch['confidence'] = 'model';

  if (trimQ) {
    const hit = byYear.trims.find(
      (t) =>
        softIncludes(t.name, trimQ) ||
        (t.aliases ?? []).some((a) => softIncludes(a, trimQ) || softIncludes(trimQ, a)),
    );
    if (hit) {
      trim = hit;
      confidence = 'exact';
    } else {
      confidence = 'partial';
    }
  } else if (byYear.trims.length === 1) {
    confidence = 'exact';
  }

  return { model: byYear, trim, year: input.year, confidence };
}

/** وحدات وعبارات تقنية عربية → إنجليزي لقيم valueEn */
export function oemArabicTechToEn(text: string): string {
  if (!text || !/[\u0600-\u06FF]/.test(text)) return text;
  return text
    .replace(/بطارية\s*~?\s*77[–-]84\s*كيلوواط\.?\s*س\s*\(حسب الفئة\)\s*—\s*منصة MEB/g,
      'Battery ~77–84 kWh (trim-dependent) — MEB platform')
    .replace(/دفع رباعي كهربائي\s*—\s*بطارية كبيرة منصة MEB/g,
      'Electric AWD — large MEB-platform battery')
    .replace(/ضمان الوكيل المحلي\s*—\s*بطارية وفق سياسة فولكسفاغن للصين\/التصدير/g,
      'Local dealer warranty — battery per Volkswagen China/export policy')
    .replace(/ضمان الوكيل المحلي\s*—\s*بطارية وفق سياسة المصنّع/g,
      'Local dealer warranty — battery per manufacturer policy')
    .replace(/ضمان الوكيل المحلي/g, 'Local dealer warranty')
    .replace(/منصة MEB/g, 'MEB platform')
    .replace(/\(حسب الفئة\)/g, '(trim-dependent)')
    .replace(/حسب الفئة/g, 'depending on trim')
    .replace(/كيلوواط\.?\s*س/gi, 'kWh')
    .replace(/كيلوواط/gi, 'kW')
    .replace(/\bكم\b/g, 'km')
    .replace(/إنش\s*(\d+)/g, '$1 inch')
    .replace(/(\d+)\s*إنش/g, '$1 inch')
    .replace(/إنش/g, 'inch')
    .replace(/حصان/g, 'hp')
    .replace(/فولت/g, 'V')
    .replace(/بطارية/g, 'Battery')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function oemToSpecRows(trim: OemTrimSpec): Array<{
  label: string;
  value: string;
  labelEn: string;
  valueEn: string;
}> {
  const rows: Array<{ label: string; value: string; labelEn: string; valueEn: string }> = [];
  const fuelMap = {
    electric: { ar: 'كهرباء 100%', en: 'Full electric' },
    hybrid: { ar: 'هايبرد', en: 'Hybrid' },
    petrol: { ar: 'بنزين', en: 'Petrol' },
    diesel: { ar: 'ديزل', en: 'Diesel' },
  } as const;

  rows.push({
    label: 'الوقود',
    value: fuelMap[trim.fuelType].ar,
    labelEn: 'Fuel',
    valueEn: fuelMap[trim.fuelType].en,
  });
  rows.push({
    label: 'المحرك / البطارية',
    value: trim.engine,
    labelEn: 'Powertrain',
    valueEn: oemArabicTechToEn(trim.engine),
  });
  if (trim.batteryKwh != null) {
    rows.push({
      label: 'سعة البطارية',
      value: `${trim.batteryKwh} كيلوواط.س`,
      labelEn: 'Battery',
      valueEn: `${trim.batteryKwh} kWh`,
    });
  }
  if (trim.rangeKm) {
    rows.push({
      label: `المدى (${trim.rangeKm.cycle})`,
      value: `${trim.rangeKm.value} كم`,
      labelEn: `Range (${trim.rangeKm.cycle})`,
      valueEn: `${trim.rangeKm.value} km`,
    });
  }
  if (trim.powerHp != null) {
    rows.push({
      label: 'القوة',
      value: trim.powerKw != null ? `${trim.powerHp} حصان (~${trim.powerKw} كيلوواط)` : `${trim.powerHp} حصان`,
      labelEn: 'Power',
      valueEn: trim.powerKw != null ? `${trim.powerHp} hp (~${trim.powerKw} kW)` : `${trim.powerHp} hp`,
    });
  }
  if (trim.chargeDcKw != null) {
    rows.push({
      label: 'الشحن السريع DC',
      value: `حتى ${trim.chargeDcKw} كيلوواط`,
      labelEn: 'DC charge',
      valueEn: `Up to ${trim.chargeDcKw} kW`,
    });
  }
  if (trim.drivetrain) {
    const driveAr =
      trim.drivetrain === 'AWD' || trim.drivetrain === '4WD'
        ? 'رباعي'
        : trim.drivetrain === 'RWD'
          ? 'خلفي'
          : 'أمامي';
    rows.push({
      label: 'الدفع',
      value: `${driveAr} (${trim.drivetrain})`,
      labelEn: 'Drivetrain',
      valueEn: trim.drivetrain,
    });
  }
  rows.push({
    label: 'المقاعد',
    value: String(trim.seats),
    labelEn: 'Seats',
    valueEn: String(trim.seats),
  });
  if (trim.wheelSize) {
    rows.push({
      label: 'قياس الجنط',
      value: trim.wheelSize,
      labelEn: 'Wheel size',
      valueEn: oemArabicTechToEn(trim.wheelSize),
    });
  }
  return rows;
}
