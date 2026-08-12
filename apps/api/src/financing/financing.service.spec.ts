import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FinancingService } from './financing.service';
import { NotFoundException } from '@nestjs/common';

describe('FinancingService', () => {
  const tenant = { id: 'tenant-1', currency: 'JOD', slug: 'qazan-amman' };
  let prisma: {
    tenant: { findUnique: ReturnType<typeof vi.fn> };
    financingPartner: { findFirst: ReturnType<typeof vi.fn> };
  };
  let service: FinancingService;

  beforeEach(() => {
    prisma = {
      tenant: { findUnique: vi.fn().mockResolvedValue(tenant) },
      financingPartner: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    service = new FinancingService(
      prisma as never,
      { send: vi.fn() } as never,
      { enqueueNotification: vi.fn() } as never,
      { arToEnMap: vi.fn().mockResolvedValue({}) } as never,
    );
  });

  it('calculates monthly installment with flat percentage rate only', async () => {
    const result = await service.quote({
      carValue: 15000,
      downPayment: 3000,
      months: 48,
    });
    // principal 12000 × 4.9% × 4 سنوات = ربح 2352 → قسط (12000+2352)/48
    expect(result.principal).toBe(12000);
    expect(result.rate).toBe(0.049);
    expect(result.fees).toBe(0);
    expect(result.monthlyInstallment).toBe(299);
    expect(result.currency).toBe('JOD');
    expect(result.source).toBe('internal_estimate');
  });

  it('uses partner rate when partnerId is provided', async () => {
    prisma.financingPartner.findFirst.mockResolvedValue({
      profitRate: 0.06,
      adminFee: 100,
      apiEndpoint: null,
    });
    const result = await service.quote({
      carValue: 10000,
      downPayment: 2000,
      months: 36,
      partnerId: 'partner-1',
    });
    expect(result.rate).toBe(0.06);
    expect(result.fees).toBe(0);
    expect(result.source).toBe('partner_config');
  });

  it('throws when tenant not found', async () => {
    prisma.tenant.findUnique.mockResolvedValue(null);
    await expect(
      service.quote({ carValue: 10000, downPayment: 2000, months: 24 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('handles zero interest rate', async () => {
    prisma.financingPartner.findFirst.mockResolvedValue({
      profitRate: 0,
      adminFee: 0,
      apiEndpoint: null,
    });
    const result = await service.quote({
      carValue: 12000,
      downPayment: 2000,
      months: 10,
      partnerId: 'p1',
    });
    expect(result.monthlyInstallment).toBe(1000);
  });
});
