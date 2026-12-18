/** ترجمة نصوص عرض السيارة للعربية/الإنجليزية دون الاعتماد على حقول En في قاعدة البيانات */

const PHRASE_MAP: Array<[string, string]> = [
  ['مواصفات رسمية من الشركة المصنّعة', 'official manufacturer specifications'],
  ['مواصفات وفق بيانات الشركة المصنّعة', 'specifications per manufacturer data'],
  ['بيانات فنية معتمدة من المصنّع', 'manufacturer-approved technical data'],
  ['مواصفات السوق الصيني', 'Chinese market specs'],
  ['المواصفات الفنية من:', 'Technical specs from:'],
  [
    'قد تختلف التجهيزات الفعلية للسيارة الموجودة في المعرض حسب رقم الشاصي والسوق؛ يُرجى التأكيد عند المعاينة.',
    'Actual equipment on the showroom car may vary by VIN and market; please confirm during viewing.',
  ],
  ['السعر النقدي المعروض', 'Listed cash price'],
  ['مع عروض تمويل عبر البنوك الشريكة', 'with financing offers via partner banks'],
  ['العداد صفر وجاهزة للمعاينة في المعرض.', 'Zero mileage and ready for viewing at the showroom.'],
  ['متاحة للمعاينة في معرض قازان موتورز.', 'Available for viewing at Qazan Motors showroom.'],
  ['المدى الرسمي:', 'Official range:'],
  ['اللون الخارجي:', 'Exterior color:'],
  ['اللون الداخلي:', 'Interior color:'],
  [
    'ضمان الوكيل المحلي — بطارية وفق سياسة فولكسفاغن للصين/التصدير',
    'Local dealer warranty — battery per Volkswagen China/export policy',
  ],
  [
    'ضمان الوكيل المحلي — بطارية وفق سياسة المصنّع',
    'Local dealer warranty — battery per manufacturer policy',
  ],
  [
    'ضمان فولكسفاغن — بطارية عالية الجهد وفق سياسة الوكالة',
    'Volkswagen warranty — high-voltage battery per dealer policy',
  ],
  ['ضمان الوكيل المحلي', 'Local dealer warranty'],
  ['بطارية وفق سياسة المصنّع', 'battery per manufacturer policy'],
  ['بطارية وفق سياسة', 'battery per'],
  ['SUV عائلي طويل', 'Long family SUV'],
  ['منصة MEB+', 'MEB+ platform'],
  ['منصة MEB', 'MEB platform'],
  ['منصة E-GMP 800 فولت', 'E-GMP 800V platform'],
  ['منصة 800 فولت', '800V platform'],
  ['حتى 6–7 مقاعد حسب التجهيز', 'Up to 6–7 seats depending on trim'],
  ['حتى 6-7 مقاعد حسب التجهيز', 'Up to 6–7 seats depending on trim'],
  ['شحن DC', 'DC charging'],
  ['شحن سريع جداً', 'Very fast charging'],
  ['شحن سريع', 'Fast charging'],
  ['شحن فائق عبر Supercharger', 'Ultra-fast Supercharger charging'],
  ['شحن فائق', 'Ultra-fast charging'],
  ['شحن Supercharger', 'Supercharger charging'],
  ['مساحة عائلية كبيرة', 'Large family space'],
  ['مساحة عائلية', 'Family space'],
  ['مساحة داخلية واسعة', 'Spacious interior'],
  ['مقصورة واسعة', 'Spacious cabin'],
  ['مقصورة فاخرة', 'Luxury cabin'],
  ['مقصورة رقمية', 'Digital cabin'],
  ['دفع رباعي كهربائي', 'Electric AWD'],
  ['دفع رباعي', 'All-wheel drive'],
  ['7 مقاعد', '7 seats'],
  ['عداد صفر', 'Zero mileage'],
  ['مواصفات المصنّع', 'OEM specs'],
  ['أنظمة سلامة', 'Safety systems'],
  ['ضمان بطارية طويل', 'Long battery warranty'],
  ['شاشة دوّارة', 'Rotating screen'],
  ['تصميم رياضي', 'Sporty design'],
  ['تصميم جريء', 'Bold design'],
  ['تصميم EQ', 'EQ design'],
  ['هدوء فائق', 'Exceptional quietness'],
  ['مساعدات قيادة', 'Driver assists'],
  ['أداء رياضي', 'Sporty performance'],
  ['أداء Performance', 'Performance'],
  ['هيكل رياضي', 'Sport chassis'],
  ['شاسيه رياضي', 'Sport chassis'],
  ['سقف زجاجي', 'Glass roof'],
  ['تحديثات برمجية OTA', 'OTA software updates'],
  ['تحديثات OTA', 'OTA updates'],
  ['فتحة خلفية واسعة', 'Large rear hatch'],
  ['أبواب جناح الصقر', 'Falcon wing doors'],
  ['معامل سحب منخفض', 'Low drag coefficient'],
  ['ADAS متقدم', 'Advanced ADAS'],
  ['مدى WLTP مرتفع', 'High WLTP range'],
  ['مدى WLTP قوي', 'Strong WLTP range'],
  ['مدى استثنائي', 'Exceptional range'],
  ['مدى مريح', 'Comfortable range'],
  ['تكلفة تشغيل منخفضة', 'Low running cost'],
  ['هاتشباك كهربائية', 'Electric hatchback'],
  ['قيادة يومية اقتصادية', 'Economical daily driving'],
  ['سيدان كهربائية طويلة المدى', 'Long-range electric sedan'],
  ['نظام هجين تويوتا', 'Toyota hybrid system'],
  ['موثوقية عالية', 'High reliability'],
  ['موثوقية تويوتا', 'Toyota reliability'],
  ['توفير وقود', 'Fuel efficiency'],
  ['هجين موثوق', 'Reliable hybrid'],
  ['ارتفاع مناسب', 'Good ground clearance'],
  ['قدرات طرق وعرة', 'Off-road capability'],
  ['فئة فاخرة عملية', 'Practical luxury class'],
  ['شخصية M', 'M character'],
  ['تسارع حاد', 'Sharp acceleration'],
  ['قيادة BMW', 'BMW driving dynamics'],
  ['Gran Coupé كهربائية', 'Electric Gran Coupé'],
  ['فخامة EQ', 'EQ luxury'],
  ['تعليق هوائي', 'Air suspension'],
  ['أداء Turbo', 'Turbo performance'],
  ['شحن 800 فولت', '800V charging'],
  ['صوت Bowers & Wilkins (حسب التجهيز)', 'Bowers & Wilkins audio (trim-dependent)'],
  ['صوت Bang & Olufsen (حسب التجهيز)', 'Bang & Olufsen audio (trim-dependent)'],
  ['يوك ستيرينغ (حسب السوق)', 'Yoke steering (market-dependent)'],
  ['شاشة خلفية', 'Rear screen'],
  ['بطارية كبيرة منصة MEB', 'Large MEB-platform battery'],
  ['بطارية ~77–84 كيلوواط.س (حسب الفئة) — منصة MEB', 'Battery ~77–84 kWh (trim-dependent) — MEB platform'],
  ['بطارية ~77-84 كيلوواط.س (حسب الفئة) — منصة MEB', 'Battery ~77–84 kWh (trim-dependent) — MEB platform'],
  ['(حسب الفئة)', '(trim-dependent)'],
  ['حسب الفئة', 'depending on trim'],
  ['حسب التجهيز', 'depending on trim'],
  ['حسب السوق', 'depending on market'],
  // جمل من fromOem: «فئة X بوقود Y»
  ['فئة SUV بوقود كهرباء 100%', 'SUV body, full electric powertrain'],
  ['فئة SUV بوقود كهرباء', 'SUV body, electric powertrain'],
  ['فئة SUV بوقود هايبرد', 'SUV body, hybrid powertrain'],
  ['فئة SUV بوقود بنزين', 'SUV body, petrol powertrain'],
  ['فئة سيدان بوقود كهرباء', 'Sedan body, electric powertrain'],
  ['فئة سيدان بوقود هايبرد', 'Sedan body, hybrid powertrain'],
  ['فئة سيدان بوقود بنزين', 'Sedan body, petrol powertrain'],
  ['فئة هاتشباك بوقود كهرباء', 'Hatchback body, electric powertrain'],
  ['فئة كروس أوفر بوقود كهرباء', 'Crossover body, electric powertrain'],
  ['بوقود كهرباء 100%', 'full electric powertrain'],
  ['بوقود كهرباء', 'electric powertrain'],
  ['بوقود هايبرد', 'hybrid powertrain'],
  ['بوقود بنزين', 'petrol powertrain'],
  ['بوقود ديزل', 'diesel powertrain'],
  ['بوقود', 'powertrain'],
  ['فئة ', 'Body '],
  // وقود / هيكل
  ['كهرباء 100%', 'Full electric'],
  ['كهربائية', 'Electric'],
  ['كهرباء', 'Electric'],
  ['هايبرد قابل للشحن', 'Plug-in hybrid'],
  ['هايبرد', 'Hybrid'],
  ['بنزين', 'Petrol'],
  ['ديزل', 'Diesel'],
  ['أوتوماتيك', 'Automatic'],
  ['يدوي', 'Manual'],
  ['سيدان', 'Sedan'],
  ['هاتشباك', 'Hatchback'],
  ['كوبيه', 'Coupe'],
  ['بيك أب', 'Pickup'],
  ['كروس أوفر', 'Crossover'],
  ['فان', 'Van'],
];

/** ألوان شائعة في المخزون */
const COLOR_MAP: Array<[string, string]> = [
  ['أبيض لؤلؤي', 'Pearl white'],
  ['ابيض لؤلؤي', 'Pearl white'],
  ['أسود معدني', 'Metallic black'],
  ['اسود معدني', 'Metallic black'],
  ['رمادي معدني', 'Metallic grey'],
  ['فضي معدني', 'Metallic silver'],
  ['أزرق معدني', 'Metallic blue'],
  ['ازرق معدني', 'Metallic blue'],
  ['أزرق فاتح', 'Light blue'],
  ['ازرق فاتح', 'Light blue'],
  ['أبيض', 'White'],
  ['ابيض', 'White'],
  ['أسود', 'Black'],
  ['اسود', 'Black'],
  ['رمادي', 'Grey'],
  ['فضي', 'Silver'],
  ['أزرق', 'Blue'],
  ['ازرق', 'Blue'],
  ['أحمر', 'Red'],
  ['احمر', 'Red'],
  ['أخضر', 'Green'],
  ['اخضر', 'Green'],
  ['بني', 'Brown'],
  ['ذهبي', 'Gold'],
  ['بيج', 'Beige'],
  ['برتقالي', 'Orange'],
  ['أصفر', 'Yellow'],
  ['اصفر', 'Yellow'],
  ['بنفسجي', 'Purple'],
  ['وردي', 'Pink'],
  ['نحاسي', 'Copper'],
  ['تيتانيوم', 'Titanium'],
  ['لؤلؤي', 'Pearl'],
  ['معدني', 'Metallic'],
];

/** لا تستخدم \\b مع العربية — لا يعمل مع الحروف غير اللاتينية */
const UNIT_REPLACEMENTS: Array<[RegExp, string]> = [
  [/كيلوواط\.?\s*س/gi, 'kWh'],
  [/كيلوواط/gi, 'kW'],
  [/(\d+)\s*كم(?=[\s).,،]|$)/g, '$1 km'],
  [/كم(?=[\s).,،]|$)/g, 'km'],
  [/إنش\s*(\d+)/g, '$1 inch'],
  [/(\d+)\s*إنش/g, '$1 inch'],
  [/إنش/g, 'inch'],
  [/حصان/g, 'hp'],
  [/فولت/g, 'V'],
  [/مقاعد/g, 'seats'],
  [/دينار(?:\s*أردني)?/gi, 'JOD'],
  [/د\.?\s*أ\.?/g, 'JOD'],
  [/بطارية/g, 'Battery'],
];

function hasArabic(s: string): boolean {
  return /[\u0600-\u06FF]/.test(s);
}

/** حوّل نصاً عربياً شائعاً في بطاقة السيارة إلى إنجليزي للعرض */
export function localizeCarCopy(text: string | null | undefined, isEn: boolean): string {
  if (!text) return '';
  if (!isEn) return text;
  if (!hasArabic(text)) return text;

  let out = text;
  const phrases = [...PHRASE_MAP, ...COLOR_MAP].sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of phrases) {
    out = out.split(from).join(to);
  }
  for (const [re, to] of UNIT_REPLACEMENTS) {
    out = out.replace(re, to);
  }

  // ترقيم عربي → لاتيني
  out = out
    .replace(/،/g, ',')
    .replace(/؛/g, ';')
    .replace(/؟/g, '?')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+,/g, ',')
    .trim();
  return out;
}

export function localizeCarList(
  items: string[] | null | undefined,
  isEn: boolean,
): string[] {
  if (!items?.length) return [];
  return items.map((i) => localizeCarCopy(i, isEn)).filter(Boolean);
}

/** مواصفة واحدة: فضّل الحقل الإنجليزي، وإن بقي عربياً طبّق الترجمة */
export function localizeSpecValue(
  value: string,
  valueEn: string | undefined,
  isEn: boolean,
): string {
  if (!isEn) return value;
  const preferred = valueEn && !hasArabic(valueEn) ? valueEn : valueEn || value;
  return localizeCarCopy(preferred, true);
}

export function localizeSpecLabel(
  label: string,
  labelEn: string | undefined,
  isEn: boolean,
): string {
  if (!isEn) return label;
  if (labelEn) return labelEn;
  return localizeCarCopy(label, true);
}

/** أيام الدوام الشائعة */
export function localizeWorkingHours(text: string | null | undefined, isEn: boolean): string {
  if (!text || !isEn) return text ?? '';
  return localizeCarCopy(
    text
      .replace(/السبت/g, 'Sat')
      .replace(/الأحد/g, 'Sun')
      .replace(/الاثنين/g, 'Mon')
      .replace(/الثلاثاء/g, 'Tue')
      .replace(/الأربعاء/g, 'Wed')
      .replace(/الخميس/g, 'Thu')
      .replace(/الجمعة/g, 'Fri')
      .replace(/يومياً/g, 'Daily')
      .replace(/مغلق/g, 'closed')
      .replace(/صباحاً/g, 'AM')
      .replace(/مساءً/g, 'PM')
      .replace(/الدوام/g, 'Hours'),
    true,
  );
}

/** أسماء فروع وعناوين أردنية شائعة → إنجليزي للعرض */
const PLACE_MAP: Array<[string, string]> = [
  ['معرض الحدائق للسيارات', 'Al-Hadaiq Motors Showroom'],
  ['بريمير لتجارة السيارات', 'Premier Auto Trading'],
  ['معرض قازان موتورز', 'Qazan Motors Showroom'],
  ['قازان موتورز', 'Qazan Motors'],
  ['عمان، وادي صقره', 'Amman, Wadi Saqra'],
  ['عمان، وادي صقرة', 'Amman, Wadi Saqra'],
  ['عمان وادي صقره', 'Amman, Wadi Saqra'],
  ['عمان وادي صقرة', 'Amman, Wadi Saqra'],
  ['وادي صقره', 'Wadi Saqra'],
  ['وادي صقرة', 'Wadi Saqra'],
  ['عمان — العبدلي', 'Amman — Abdali'],
  ['عمان، العبدلي', 'Amman, Abdali'],
  ['العبدلي', 'Abdali'],
  ['الجبيهة', 'Jubaiha'],
  ['خلدا', 'Khalda'],
  ['الصويفية', 'Sweifieh'],
  ['الشميساني', 'Shmeisani'],
  ['ماركا', 'Marka'],
  ['الزرقاء', 'Zarqa'],
  ['إربد', 'Irbid'],
  ['اربد', 'Irbid'],
  ['العقبة', 'Aqaba'],
  ['عمان', 'Amman'],
  ['عمّان', 'Amman'],
  ['تجارة السيارات', 'Auto Trading'],
  ['للسيارات', 'Motors'],
  ['معرض', 'Showroom'],
];

/** ترجمة اسم/عنوان الفرع عند العرض بالإنجليزية */
export function localizePlaceCopy(text: string | null | undefined, isEn: boolean): string {
  if (!text) return '';
  if (!isEn) return text;
  if (!hasArabic(text)) return text;

  let out = text;
  const places = [...PLACE_MAP].sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of places) {
    out = out.split(from).join(to);
  }
  return localizeCarCopy(out, true);
}
