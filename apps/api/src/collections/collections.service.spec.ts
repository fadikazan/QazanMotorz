import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CollectionsService } from './collections.service';

vi.mock('../common/helpers', () => ({
  getTenantId: vi.fn().mockResolvedValue('t1'),
  getTenant: vi.fn(),
  paginate: (page: number, limit: number) => ({
    skip: (page - 1) * limit,
    take: limit,
    page,
    limit,
  }),
  paginatedMeta: (total: number, page: number, limit: number) => ({
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }),
}));

describe('CollectionsService', () => {
  let prisma: {
    installment: {
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
    };
    lateFeePolicy: { findFirst: ReturnType<typeof vi.fn> };
  };
  let service: CollectionsService;

  beforeEach(() => {
    prisma = {
      installment: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'i1', amount: 500, status: 'overdue' },
          { id: 'i2', amount: 500, status: 'pending' },
        ]),
        count: vi.fn().mockResolvedValue(2),
        updateMany: vi.fn().mockResolvedValue({ count: 3 }),
      },
      lateFeePolicy: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    service = new CollectionsService(prisma as never);
  });

  it('lists installments for tenant', async () => {
    const result = await service.listInstallments(undefined, 1, 50);
    expect(result.data).toHaveLength(2);
    expect(result.meta.total).toBe(2);
  });

  it('marks overdue pending installments', async () => {
    prisma.installment.updateMany = vi.fn().mockResolvedValue({ count: 3 });
    const result = await service.markOverdue();
    expect(result.updated).toBe(3);
  });
});
