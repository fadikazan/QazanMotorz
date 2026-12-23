export const GARAGE_CODE = /^[A-Za-z0-9]{10}$/;
export const GARAGE_MAX = 12;
export const PORTRAIT = { url: '/brand/app-icon-512.png', width: 512, height: 512, alt: 'فادي قازان' };

export function garageMetadata(en: boolean) {
  const title = en ? 'My garage | Qazan Motors' : 'كراجي | قازان موتورز';
  const description = en ? 'See the cars I picked for you.' : 'شاهد السيارات التي اخترتها لك.';
  return {
    title, description,
    robots: { index: false, follow: false },
    openGraph: {
      type: 'website' as const, siteName: 'Qazan Motors', locale: en ? 'en_US' : 'ar_JO',
      title, description, images: [PORTRAIT],
    },
    twitter: { card: 'summary' as const, title, description, images: [PORTRAIT.url] },
  };
}
