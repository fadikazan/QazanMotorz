export const SITE = {
  phone: '0799188712',
  phoneDisplay: '0799188712',
  whatsapp: '962799188712',
  email: 'info@qazanmotors.com',
  website: 'https://www.qazanmotors.com',
  websiteDisplay: 'www.qazanmotors.com',
  instagram: 'https://www.instagram.com/qazan_motors',
  instagramHandle: '@qazan_motors',
  companyAr: 'شركة قازان لتجارة السيارات',
  companyEn: 'Qazan Motors Trading Co.',
  mapsUrl: 'https://maps.app.goo.gl/FvFoFLgBX5scoH2c8',
  address: 'معرض الحدائق للسيارات — عمّان، وادي صقرة',
  addressEn: 'Al-Hadaiq Motors Showroom — Amman, Wadi Saqra',
  hours: 'السبت–الخميس: 09:00 صباحاً – 09:00 مساءً · الجمعة مغلق',
  hoursEn: 'Sat–Thu: 09:00 AM – 09:00 PM · Closed Friday',
};

export type NavLink = { href: string; labelKey: string };
export type NavGroup = { labelKey: string; items: NavLink[] };

/** قائمة رئيسية ظاهرة بالكامل على الشاشة */
export const primaryNav: Array<NavLink | NavGroup> = [
  { href: '/inventory', labelKey: 'cars' },
  { href: '/plates', labelKey: 'plates' },
  { href: '/financing', labelKey: 'financing' },
  { href: '/valuation', labelKey: 'valuation' },
  { href: '/charging', labelKey: 'charging' },
  { href: '/wholesale', labelKey: 'wholesale' },
  { href: '/about', labelKey: 'about' },
];

/** القائمة الكاملة (للتوافق مع المكوّنات القديمة) */
export const mainNav: Array<NavLink | NavGroup> = [
  { href: '/', labelKey: 'home' },
  { href: '/inventory', labelKey: 'cars' },
  { href: '/financing', labelKey: 'financing' },
  { href: '/charging', labelKey: 'charging' },
  {
    labelKey: 'servicesMenu',
    items: [
      { href: '/services', labelKey: 'services' },
      { href: '/valuation', labelKey: 'valuation' },
      { href: '/sell', labelKey: 'sell' },
      { href: '/find-car', labelKey: 'findCar' },
    ],
  },
  {
    labelKey: 'wholesaleMenu',
    items: [
      { href: '/wholesale', labelKey: 'wholesaleCatalog' },
      { href: '/wholesale/portal', labelKey: 'wholesalePortal' },
    ],
  },
  { href: '/about', labelKey: 'about' },
  { href: '/contact', labelKey: 'contact' },
];

export const footerNav = {
  company: [
    { href: '/about', labelKey: 'about' },
    { href: '/services', labelKey: 'services' },
    { href: '/faq', labelKey: 'faq' },
  ],
  services: [
    { href: '/inventory', labelKey: 'cars' },
    { href: '/plates', labelKey: 'plates' },
    { href: '/sold', labelKey: 'sold' },
    { href: '/financing', labelKey: 'financing' },
    { href: '/valuation', labelKey: 'valuation' },
    { href: '/sell', labelKey: 'sell' },
    { href: '/find-car', labelKey: 'findCar' },
    { href: '/compare', labelKey: 'compare' },
    { href: '/saved', labelKey: 'saved' },
    { href: '/guides/ownership-transfer', labelKey: 'transferGuide' },
    { href: '/charging', labelKey: 'charging' },
    { href: '/wholesale', labelKey: 'wholesale' },
  ],
  legal: [
    { href: '/terms', labelKey: 'terms' },
    { href: '/privacy', labelKey: 'privacy' },
    { href: '/contact', labelKey: 'contact' },
  ],
};

export const homeSteps = [
  { step: 1, titleKey: 'step1Title', descKey: 'step1Desc' },
  { step: 2, titleKey: 'step2Title', descKey: 'step2Desc' },
  { step: 3, titleKey: 'step3Title', descKey: 'step3Desc' },
  { step: 4, titleKey: 'step4Title', descKey: 'step4Desc' },
];

export const trustStats = [
  { value: '15+', labelKey: 'statYears' },
  { value: '500+', labelKey: 'statCars' },
  { value: '4', labelKey: 'statCountries' },
  { value: '98%', labelKey: 'statSatisfaction' },
];

export const quickCategories = [
  { href: '/inventory?bodyType=sedan', labelKey: 'catSedan', emoji: '🚗' },
  { href: '/inventory?bodyType=suv', labelKey: 'catSuv', emoji: '🚙' },
  { href: '/inventory?condition=new', labelKey: 'catNew', emoji: '✨' },
  { href: '/inventory?condition=used', labelKey: 'catUsed', emoji: '🔁' },
  { href: '/financing', labelKey: 'catFinance', emoji: '💳' },
  { href: '/charging', labelKey: 'catCharging', emoji: '⚡' },
];
