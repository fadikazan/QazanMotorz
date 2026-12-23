import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { GARAGE_CODE, garageMetadata } from '@/lib/garage-share';
import { SharedGarage } from '@/components/shared-garage';

export async function generateMetadata() {
  return garageMetadata(await getLocale() === 'en');
}

export default async function GarageLink({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!GARAGE_CODE.test(code)) notFound();
  const selection = await apiFetch<{ ids: string[] }>('/garages/' + code).catch(error => {
    if (error instanceof Error && error.message === 'API error: 404') notFound();
    throw error;
  });
  return <SharedGarage ids={selection.ids} />;
}
