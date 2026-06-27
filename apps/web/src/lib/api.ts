const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export interface CarListResponse {
  data: Array<{
    id: string;
    internalCode: string;
    title: string;
    make: string;
    model: string;
    year: number;
    mileage: number;
    cashPrice: number;
    currency: string;
    monthlyInstallment: number | null;
    cover: string | null;
    status: string;
    fuelType: string;
    transmission: string;
  }>;
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export function getCars(params?: Record<string, string>) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return apiFetch<CarListResponse>(`/cars${qs}`);
}

export function getCar(id: string) {
  return apiFetch<Record<string, unknown>>(`/cars/${id}`);
}

export function getFinancingQuote(body: {
  carValue: number;
  downPayment: number;
  months: number;
  partnerId?: string;
}) {
  return apiFetch<{
    monthlyInstallment: number;
    totalCost: number;
    currency: string;
  }>('/financing/quote', {
    method: 'POST',
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

export function createCustomer(body: { fullName: string; phone: string; email?: string; source?: string }) {
  return apiFetch<{ id: string }>('/customers', {
    method: 'POST',
    body: JSON.stringify({ ...body, source: body.source ?? 'website' }),
    cache: 'no-store',
  });
}

export function createLead(body: { customerId: string; carId?: string }) {
  return apiFetch('/leads', { method: 'POST', body: JSON.stringify(body), cache: 'no-store' });
}

export function createFinancingRequest(body: {
  customerId: string;
  carId: string;
  carValue: number;
  downPayment: number;
  months: number;
  monthlyIncome?: number;
}) {
  return apiFetch('/financing/requests', {
    method: 'POST',
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

export function createAppointment(body: {
  carId: string;
  customerId: string;
  branchId: string;
  scheduledAt: string;
  notes?: string;
}) {
  return apiFetch('/appointments', {
    method: 'POST',
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

export function getTenant() {
  return apiFetch<{ id: string; branches: Array<{ id: string; name: string }> }>('/tenants/current');
}

export function getFinancingPartners() {
  return apiFetch<Array<{ id: string; name: string; type: string }>>('/financing/partners');
}

export function getWholesaleCatalog() {
  return apiFetch<Array<Record<string, unknown>>>('/wholesale/catalog');
}
