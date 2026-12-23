import { getLocale } from 'next-intl/server';
import { SharedGarage } from '@/components/shared-garage';
import { GARAGE_MAX, garageMetadata } from '@/lib/garage-share';

export async function generateMetadata() {
  return garageMetadata(await getLocale() === 'en');
}

// Previously sent links remain readable.
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

export default async function LegacyGarage({searchParams}: {searchParams: Promise<{cars?: string | string[]}>}) {
  const { cars } = await searchParams;
  const ids = typeof cars === 'string' ? Array.from(new Set(cars.split(',').filter(id=>uuid.test(id)))).slice(0, GARAGE_MAX) : [];
  return <SharedGarage ids={ids} />;
}
