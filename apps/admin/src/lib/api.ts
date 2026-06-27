const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('qazan_token');
}

export async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });
  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('qazan_token');
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export async function login(identifier: string, password: string, totpCode?: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password, totpCode }),
  });
  if (!res.ok) throw new Error('Login failed');
  const data = await res.json();
  if (data.requires2fa) return data;
  localStorage.setItem('qazan_token', data.accessToken);
  document.cookie = `qazan_auth=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  return data;
}

export function logout() {
  localStorage.removeItem('qazan_token');
  document.cookie = 'qazan_auth=; path=/; max-age=0';
  window.location.href = '/login';
}

export interface DashboardStats {
  availableCars: number;
  soldCars: number;
  newCustomers: number;
  newLeads: number;
  financingRequests: number;
  overdueInstallments: number;
  dueToday: number;
  collectedThisMonth: number;
  revenueThisMonth: number;
  expensesThisMonth: number;
  profitThisMonth: number;
}

export function getDashboardStats() {
  return adminFetch<DashboardStats>('/dashboard/stats');
}

export function getCarsAdmin(params?: Record<string, string>) {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/cars${qs}`);
}

export function getLeadsKanban() {
  return adminFetch<Record<string, unknown[]>>('/leads/kanban');
}

export function getCustomers(page = 1) {
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/customers?page=${page}`);
}

export function getCustomer(id: string) {
  return adminFetch<Record<string, unknown>>(`/customers/${id}`);
}

export function addInteraction(leadId: string, body: { type: string; summary: string; outcome?: string }) {
  return adminFetch(`/leads/${leadId}/interactions`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getFinancingRequests(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/financing/requests${qs}`);
}

export function getContracts() {
  return adminFetch<{ data: unknown[]; meta: unknown }>('/contracts');
}

export function getInstallments(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/installments${qs}`);
}

export function getCollectionsSummary() {
  return adminFetch<{ dueToday: number; overdue: number; collectedThisMonth: number }>('/collections/summary');
}

export function getWholesaleOrders() {
  return adminFetch<{ data: unknown[]; meta: unknown }>('/wholesale/orders');
}

export function getAppointments(status?: string) {
  const qs = status ? `?status=${status}` : '';
  return adminFetch<{ data: unknown[]; meta: unknown }>(`/appointments${qs}`);
}

export function updateAppointmentStatus(id: string, status: string) {
  return adminFetch(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function getNotifications() {
  return adminFetch<{ data: unknown[] }>('/notifications');
}

export function sendNotification(body: {
  channel: string;
  templateKey: string;
  eventType: string;
  customerId?: string;
  payload?: Record<string, unknown>;
}) {
  return adminFetch('/notifications/send', { method: 'POST', body: JSON.stringify(body) });
}

export function getReport(key: string) {
  return adminFetch<Record<string, unknown>>(`/reports/${key}`);
}

export function updateLeadStage(id: string, stage: string) {
  return adminFetch(`/leads/${id}/stage`, {
    method: 'PATCH',
    body: JSON.stringify({ stage }),
  });
}

export function approveFinancing(id: string, status: string) {
  return adminFetch(`/financing/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function recordPayment(body: {
  installmentId: string;
  contractId?: string;
  amount: number;
  method: string;
}) {
  return adminFetch('/installments/payments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function requestContractOtp(id: string) {
  return adminFetch(`/contracts/${id}/sign-otp`, { method: 'POST', body: '{}' });
}

export function signContract(id: string, otp: string) {
  return adminFetch(`/contracts/${id}/sign`, {
    method: 'POST',
    body: JSON.stringify({ otp }),
  });
}

export function createInstallmentPlan(contractId: string, months: number) {
  return adminFetch(`/contracts/${contractId}/installment-plan`, {
    method: 'POST',
    body: JSON.stringify({ months }),
  });
}

export function archiveContract(id: string) {
  return adminFetch(`/contracts/${id}/archive`, { method: 'POST', body: '{}' });
}

export function setup2fa() {
  return adminFetch<{ secret: string; otpauth: string }>('/auth/2fa/setup', { method: 'POST', body: '{}' });
}

export function enable2fa(totpCode: string) {
  return adminFetch('/auth/2fa/enable', { method: 'POST', body: JSON.stringify({ totpCode }) });
}
