/** رموز دول موسّعة للتواصل عبر واتساب — الأردن أولاً ثم المنطقة ثم العالم */
export type CountryCodeOption = {
  code: string;
  dial: string;
  flag: string;
  nameAr: string;
  nameEn: string;
};

export const COUNTRY_CODES: CountryCodeOption[] = [
  // ── الشرق الأوسط وشمال أفريقيا ──
  { code: 'JO', dial: '962', flag: '🇯🇴', nameAr: 'الأردن', nameEn: 'Jordan' },
  { code: 'SA', dial: '966', flag: '🇸🇦', nameAr: 'السعودية', nameEn: 'Saudi Arabia' },
  { code: 'AE', dial: '971', flag: '🇦🇪', nameAr: 'الإمارات', nameEn: 'UAE' },
  { code: 'KW', dial: '965', flag: '🇰🇼', nameAr: 'الكويت', nameEn: 'Kuwait' },
  { code: 'QA', dial: '974', flag: '🇶🇦', nameAr: 'قطر', nameEn: 'Qatar' },
  { code: 'BH', dial: '973', flag: '🇧🇭', nameAr: 'البحرين', nameEn: 'Bahrain' },
  { code: 'OM', dial: '968', flag: '🇴🇲', nameAr: 'عُمان', nameEn: 'Oman' },
  { code: 'YE', dial: '967', flag: '🇾🇪', nameAr: 'اليمن', nameEn: 'Yemen' },
  { code: 'IQ', dial: '964', flag: '🇮🇶', nameAr: 'العراق', nameEn: 'Iraq' },
  { code: 'PS', dial: '970', flag: '🇵🇸', nameAr: 'فلسطين', nameEn: 'Palestine' },
  { code: 'LB', dial: '961', flag: '🇱🇧', nameAr: 'لبنان', nameEn: 'Lebanon' },
  { code: 'SY', dial: '963', flag: '🇸🇾', nameAr: 'سوريا', nameEn: 'Syria' },
  { code: 'EG', dial: '20', flag: '🇪🇬', nameAr: 'مصر', nameEn: 'Egypt' },
  { code: 'LY', dial: '218', flag: '🇱🇾', nameAr: 'ليبيا', nameEn: 'Libya' },
  { code: 'TN', dial: '216', flag: '🇹🇳', nameAr: 'تونس', nameEn: 'Tunisia' },
  { code: 'DZ', dial: '213', flag: '🇩🇿', nameAr: 'الجزائر', nameEn: 'Algeria' },
  { code: 'MA', dial: '212', flag: '🇲🇦', nameAr: 'المغرب', nameEn: 'Morocco' },
  { code: 'SD', dial: '249', flag: '🇸🇩', nameAr: 'السودان', nameEn: 'Sudan' },
  { code: 'MR', dial: '222', flag: '🇲🇷', nameAr: 'موريتانيا', nameEn: 'Mauritania' },
  { code: 'SO', dial: '252', flag: '🇸🇴', nameAr: 'الصومال', nameEn: 'Somalia' },
  { code: 'DJ', dial: '253', flag: '🇩🇯', nameAr: 'جيبوتي', nameEn: 'Djibouti' },
  { code: 'KM', dial: '269', flag: '🇰🇲', nameAr: 'جزر القمر', nameEn: 'Comoros' },

  // ── تركيا وإيران وآسيا المجاورة ──
  { code: 'TR', dial: '90', flag: '🇹🇷', nameAr: 'تركيا', nameEn: 'Turkey' },
  { code: 'IR', dial: '98', flag: '🇮🇷', nameAr: 'إيران', nameEn: 'Iran' },
  { code: 'AF', dial: '93', flag: '🇦🇫', nameAr: 'أفغانستان', nameEn: 'Afghanistan' },
  { code: 'PK', dial: '92', flag: '🇵🇰', nameAr: 'باكستان', nameEn: 'Pakistan' },
  { code: 'IN', dial: '91', flag: '🇮🇳', nameAr: 'الهند', nameEn: 'India' },
  { code: 'BD', dial: '880', flag: '🇧🇩', nameAr: 'بنغلاديش', nameEn: 'Bangladesh' },
  { code: 'LK', dial: '94', flag: '🇱🇰', nameAr: 'سريلانكا', nameEn: 'Sri Lanka' },
  { code: 'NP', dial: '977', flag: '🇳🇵', nameAr: 'نيبال', nameEn: 'Nepal' },
  { code: 'MV', dial: '960', flag: '🇲🇻', nameAr: 'المالديف', nameEn: 'Maldives' },

  // ── شرق وجنوب شرق آسيا ──
  { code: 'CN', dial: '86', flag: '🇨🇳', nameAr: 'الصين', nameEn: 'China' },
  { code: 'HK', dial: '852', flag: '🇭🇰', nameAr: 'هونغ كونغ', nameEn: 'Hong Kong' },
  { code: 'TW', dial: '886', flag: '🇹🇼', nameAr: 'تايوان', nameEn: 'Taiwan' },
  { code: 'JP', dial: '81', flag: '🇯🇵', nameAr: 'اليابان', nameEn: 'Japan' },
  { code: 'KR', dial: '82', flag: '🇰🇷', nameAr: 'كوريا الجنوبية', nameEn: 'South Korea' },
  { code: 'SG', dial: '65', flag: '🇸🇬', nameAr: 'سنغافورة', nameEn: 'Singapore' },
  { code: 'MY', dial: '60', flag: '🇲🇾', nameAr: 'ماليزيا', nameEn: 'Malaysia' },
  { code: 'ID', dial: '62', flag: '🇮🇩', nameAr: 'إندونيسيا', nameEn: 'Indonesia' },
  { code: 'TH', dial: '66', flag: '🇹🇭', nameAr: 'تايلاند', nameEn: 'Thailand' },
  { code: 'VN', dial: '84', flag: '🇻🇳', nameAr: 'فيتنام', nameEn: 'Vietnam' },
  { code: 'PH', dial: '63', flag: '🇵🇭', nameAr: 'الفلبين', nameEn: 'Philippines' },
  { code: 'KH', dial: '855', flag: '🇰🇭', nameAr: 'كمبوديا', nameEn: 'Cambodia' },
  { code: 'MM', dial: '95', flag: '🇲🇲', nameAr: 'ميانمار', nameEn: 'Myanmar' },
  { code: 'LA', dial: '856', flag: '🇱🇦', nameAr: 'لاوس', nameEn: 'Laos' },
  { code: 'BN', dial: '673', flag: '🇧🇳', nameAr: 'بروناي', nameEn: 'Brunei' },
  { code: 'MN', dial: '976', flag: '🇲🇳', nameAr: 'منغوليا', nameEn: 'Mongolia' },
  { code: 'KZ', dial: '7', flag: '🇰🇿', nameAr: 'كازاخستان', nameEn: 'Kazakhstan' },
  { code: 'UZ', dial: '998', flag: '🇺🇿', nameAr: 'أوزبكستان', nameEn: 'Uzbekistan' },
  { code: 'AZ', dial: '994', flag: '🇦🇿', nameAr: 'أذربيجان', nameEn: 'Azerbaijan' },
  { code: 'GE', dial: '995', flag: '🇬🇪', nameAr: 'جورجيا', nameEn: 'Georgia' },
  { code: 'AM', dial: '374', flag: '🇦🇲', nameAr: 'أرمينيا', nameEn: 'Armenia' },

  // ── أوروبا ──
  { code: 'GB', dial: '44', flag: '🇬🇧', nameAr: 'بريطانيا', nameEn: 'United Kingdom' },
  { code: 'IE', dial: '353', flag: '🇮🇪', nameAr: 'أيرلندا', nameEn: 'Ireland' },
  { code: 'FR', dial: '33', flag: '🇫🇷', nameAr: 'فرنسا', nameEn: 'France' },
  { code: 'DE', dial: '49', flag: '🇩🇪', nameAr: 'ألمانيا', nameEn: 'Germany' },
  { code: 'IT', dial: '39', flag: '🇮🇹', nameAr: 'إيطاليا', nameEn: 'Italy' },
  { code: 'ES', dial: '34', flag: '🇪🇸', nameAr: 'إسبانيا', nameEn: 'Spain' },
  { code: 'PT', dial: '351', flag: '🇵🇹', nameAr: 'البرتغال', nameEn: 'Portugal' },
  { code: 'NL', dial: '31', flag: '🇳🇱', nameAr: 'هولندا', nameEn: 'Netherlands' },
  { code: 'BE', dial: '32', flag: '🇧🇪', nameAr: 'بلجيكا', nameEn: 'Belgium' },
  { code: 'LU', dial: '352', flag: '🇱🇺', nameAr: 'لوكسمبورغ', nameEn: 'Luxembourg' },
  { code: 'CH', dial: '41', flag: '🇨🇭', nameAr: 'سويسرا', nameEn: 'Switzerland' },
  { code: 'AT', dial: '43', flag: '🇦🇹', nameAr: 'النمسا', nameEn: 'Austria' },
  { code: 'SE', dial: '46', flag: '🇸🇪', nameAr: 'السويد', nameEn: 'Sweden' },
  { code: 'NO', dial: '47', flag: '🇳🇴', nameAr: 'النرويج', nameEn: 'Norway' },
  { code: 'DK', dial: '45', flag: '🇩🇰', nameAr: 'الدنمارك', nameEn: 'Denmark' },
  { code: 'FI', dial: '358', flag: '🇫🇮', nameAr: 'فنلندا', nameEn: 'Finland' },
  { code: 'PL', dial: '48', flag: '🇵🇱', nameAr: 'بولندا', nameEn: 'Poland' },
  { code: 'CZ', dial: '420', flag: '🇨🇿', nameAr: 'التشيك', nameEn: 'Czechia' },
  { code: 'SK', dial: '421', flag: '🇸🇰', nameAr: 'سلوفاكيا', nameEn: 'Slovakia' },
  { code: 'HU', dial: '36', flag: '🇭🇺', nameAr: 'هنغاريا', nameEn: 'Hungary' },
  { code: 'RO', dial: '40', flag: '🇷🇴', nameAr: 'رومانيا', nameEn: 'Romania' },
  { code: 'BG', dial: '359', flag: '🇧🇬', nameAr: 'بلغاريا', nameEn: 'Bulgaria' },
  { code: 'GR', dial: '30', flag: '🇬🇷', nameAr: 'اليونان', nameEn: 'Greece' },
  { code: 'CY', dial: '357', flag: '🇨🇾', nameAr: 'قبرص', nameEn: 'Cyprus' },
  { code: 'MT', dial: '356', flag: '🇲🇹', nameAr: 'مالطا', nameEn: 'Malta' },
  { code: 'HR', dial: '385', flag: '🇭🇷', nameAr: 'كرواتيا', nameEn: 'Croatia' },
  { code: 'RS', dial: '381', flag: '🇷🇸', nameAr: 'صربيا', nameEn: 'Serbia' },
  { code: 'BA', dial: '387', flag: '🇧🇦', nameAr: 'البوسنة', nameEn: 'Bosnia' },
  { code: 'SI', dial: '386', flag: '🇸🇮', nameAr: 'سلوفينيا', nameEn: 'Slovenia' },
  { code: 'AL', dial: '355', flag: '🇦🇱', nameAr: 'ألبانيا', nameEn: 'Albania' },
  { code: 'MK', dial: '389', flag: '🇲🇰', nameAr: 'مقدونيا الشمالية', nameEn: 'North Macedonia' },
  { code: 'UA', dial: '380', flag: '🇺🇦', nameAr: 'أوكرانيا', nameEn: 'Ukraine' },
  { code: 'RU', dial: '7', flag: '🇷🇺', nameAr: 'روسيا', nameEn: 'Russia' },
  { code: 'BY', dial: '375', flag: '🇧🇾', nameAr: 'بيلاروس', nameEn: 'Belarus' },
  { code: 'MD', dial: '373', flag: '🇲🇩', nameAr: 'مولدوفا', nameEn: 'Moldova' },
  { code: 'LT', dial: '370', flag: '🇱🇹', nameAr: 'ليتوانيا', nameEn: 'Lithuania' },
  { code: 'LV', dial: '371', flag: '🇱🇻', nameAr: 'لاتفيا', nameEn: 'Latvia' },
  { code: 'EE', dial: '372', flag: '🇪🇪', nameAr: 'إستونيا', nameEn: 'Estonia' },
  { code: 'IS', dial: '354', flag: '🇮🇸', nameAr: 'آيسلندا', nameEn: 'Iceland' },

  // ── الأمريكتان ──
  { code: 'US', dial: '1', flag: '🇺🇸', nameAr: 'الولايات المتحدة', nameEn: 'United States' },
  { code: 'CA', dial: '1', flag: '🇨🇦', nameAr: 'كندا', nameEn: 'Canada' },
  { code: 'MX', dial: '52', flag: '🇲🇽', nameAr: 'المكسيك', nameEn: 'Mexico' },
  { code: 'BR', dial: '55', flag: '🇧🇷', nameAr: 'البرازيل', nameEn: 'Brazil' },
  { code: 'AR', dial: '54', flag: '🇦🇷', nameAr: 'الأرجنتين', nameEn: 'Argentina' },
  { code: 'CL', dial: '56', flag: '🇨🇱', nameAr: 'تشيلي', nameEn: 'Chile' },
  { code: 'CO', dial: '57', flag: '🇨🇴', nameAr: 'كولومبيا', nameEn: 'Colombia' },
  { code: 'PE', dial: '51', flag: '🇵🇪', nameAr: 'بيرو', nameEn: 'Peru' },
  { code: 'VE', dial: '58', flag: '🇻🇪', nameAr: 'فنزويلا', nameEn: 'Venezuela' },
  { code: 'EC', dial: '593', flag: '🇪🇨', nameAr: 'الإكوادور', nameEn: 'Ecuador' },
  { code: 'UY', dial: '598', flag: '🇺🇾', nameAr: 'أوروغواي', nameEn: 'Uruguay' },
  { code: 'PY', dial: '595', flag: '🇵🇾', nameAr: 'باراغواي', nameEn: 'Paraguay' },
  { code: 'BO', dial: '591', flag: '🇧🇴', nameAr: 'بوليفيا', nameEn: 'Bolivia' },
  { code: 'CR', dial: '506', flag: '🇨🇷', nameAr: 'كوستاريكا', nameEn: 'Costa Rica' },
  { code: 'PA', dial: '507', flag: '🇵🇦', nameAr: 'بنما', nameEn: 'Panama' },
  { code: 'GT', dial: '502', flag: '🇬🇹', nameAr: 'غواتيمالا', nameEn: 'Guatemala' },
  { code: 'DO', dial: '1809', flag: '🇩🇴', nameAr: 'جمهورية الدومينيكان', nameEn: 'Dominican Republic' },
  { code: 'PR', dial: '1787', flag: '🇵🇷', nameAr: 'بورتوريكو', nameEn: 'Puerto Rico' },
  { code: 'JM', dial: '1876', flag: '🇯🇲', nameAr: 'جامايكا', nameEn: 'Jamaica' },
  { code: 'TT', dial: '1868', flag: '🇹🇹', nameAr: 'ترينيداد وتوباغو', nameEn: 'Trinidad & Tobago' },
  { code: 'CU', dial: '53', flag: '🇨🇺', nameAr: 'كوبا', nameEn: 'Cuba' },

  // ── أفريقيا جنوب الصحراء ──
  { code: 'ZA', dial: '27', flag: '🇿🇦', nameAr: 'جنوب أفريقيا', nameEn: 'South Africa' },
  { code: 'NG', dial: '234', flag: '🇳🇬', nameAr: 'نيجيريا', nameEn: 'Nigeria' },
  { code: 'KE', dial: '254', flag: '🇰🇪', nameAr: 'كينيا', nameEn: 'Kenya' },
  { code: 'ET', dial: '251', flag: '🇪🇹', nameAr: 'إثيوبيا', nameEn: 'Ethiopia' },
  { code: 'GH', dial: '233', flag: '🇬🇭', nameAr: 'غانا', nameEn: 'Ghana' },
  { code: 'TZ', dial: '255', flag: '🇹🇿', nameAr: 'تنزانيا', nameEn: 'Tanzania' },
  { code: 'UG', dial: '256', flag: '🇺🇬', nameAr: 'أوغندا', nameEn: 'Uganda' },
  { code: 'RW', dial: '250', flag: '🇷🇼', nameAr: 'رواندا', nameEn: 'Rwanda' },
  { code: 'SN', dial: '221', flag: '🇸🇳', nameAr: 'السنغال', nameEn: 'Senegal' },
  { code: 'CI', dial: '225', flag: '🇨🇮', nameAr: 'ساحل العاج', nameEn: 'Ivory Coast' },
  { code: 'CM', dial: '237', flag: '🇨🇲', nameAr: 'الكاميرون', nameEn: 'Cameroon' },
  { code: 'AO', dial: '244', flag: '🇦🇴', nameAr: 'أنغولا', nameEn: 'Angola' },
  { code: 'MZ', dial: '258', flag: '🇲🇿', nameAr: 'موزمبيق', nameEn: 'Mozambique' },
  { code: 'ZW', dial: '263', flag: '🇿🇼', nameAr: 'زيمبابوي', nameEn: 'Zimbabwe' },
  { code: 'ZM', dial: '260', flag: '🇿🇲', nameAr: 'زامبيا', nameEn: 'Zambia' },
  { code: 'BW', dial: '267', flag: '🇧🇼', nameAr: 'بوتسوانا', nameEn: 'Botswana' },
  { code: 'NA', dial: '264', flag: '🇳🇦', nameAr: 'ناميبيا', nameEn: 'Namibia' },
  { code: 'MU', dial: '230', flag: '🇲🇺', nameAr: 'موريشيوس', nameEn: 'Mauritius' },
  { code: 'RE', dial: '262', flag: '🇷🇪', nameAr: 'ريونيون', nameEn: 'Réunion' },

  // ── أوقيانوسيا ──
  { code: 'AU', dial: '61', flag: '🇦🇺', nameAr: 'أستراليا', nameEn: 'Australia' },
  { code: 'NZ', dial: '64', flag: '🇳🇿', nameAr: 'نيوزيلندا', nameEn: 'New Zealand' },
  { code: 'FJ', dial: '679', flag: '🇫🇯', nameAr: 'فيجي', nameEn: 'Fiji' },
  { code: 'PG', dial: '675', flag: '🇵🇬', nameAr: 'بابوا غينيا الجديدة', nameEn: 'Papua New Guinea' },
];

export function normalizeLocalPhone(raw: string): string {
  return raw.replace(/\D/g, '').replace(/^0+/, '');
}

export function buildE164(dial: string, localPhone: string): string {
  return `+${dial}${normalizeLocalPhone(localPhone)}`;
}

export function buildWhatsAppDigits(dial: string, localPhone: string): string {
  return `${dial}${normalizeLocalPhone(localPhone)}`;
}
