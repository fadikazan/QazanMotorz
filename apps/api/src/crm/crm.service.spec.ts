import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CrmService } from './crm.service';

vi.mock('../common/helpers', () => ({
  getTenantId: vi.fn().mockResolvedValue('t1'),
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
    totalPages: Math.ceil(total / limit) || 1,
  }),
}));

describe('CrmService', () => {
  let prisma: {
    lead: { findMany: ReturnType<typeof vi.fn> };
  };
  let service: CrmService;

  beforeEach(() => {
    prisma = {
      lead: { findMany: vi.fn().mockResolvedValue([{ id: 'l1', stage: 'new' }]) },
    };
    service = new CrmService(prisma as never);
  });

  it('returns kanban columns', async () => {
    const result = await service.kanban();
    expect(result.new).toHaveLength(1);
    expect(prisma.lead.findMany).toHaveBeenCalled();
  });
});
