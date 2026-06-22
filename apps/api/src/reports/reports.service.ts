import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId } from '../common/helpers';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getReport(key: string) {
    const tenantId = await getTenantId(this.prisma);

    switch (key) {
      case 'sales': {
        const sold = await this.prisma.car.count({
          where: { tenantId, status: 'sold', deletedAt: null },
        });
        const revenue = await this.prisma.transaction.aggregate({
          where: { tenantId, type: 'sale', direction: 'in' },
          _sum: { amount: true },
        });
        return { soldCars: sold, totalRevenue: Number(revenue._sum.amount ?? 0) };
      }
      case 'inventory': {
        const byStatus = await this.prisma.car.groupBy({
          by: ['status'],
          where: { tenantId, deletedAt: null },
          _count: true,
        });
        return { byStatus };
      }
      case 'customers': {
        const total = await this.prisma.customer.count({ where: { tenantId, deletedAt: null } });
        const bySource = await this.prisma.customer.groupBy({
          by: ['source'],
          where: { tenantId, deletedAt: null },
          _count: true,
        });
        return { total, bySource };
      }
      case 'collections': {
        const overdue = await this.prisma.installment.count({
          where: { status: 'overdue', plan: { tenantId } },
        });
        const collected = await this.prisma.payment.aggregate({
          where: { tenantId },
          _sum: { amount: true },
        });
        return { overdue, totalCollected: Number(collected._sum.amount ?? 0) };
      }
      case 'financing': {
        const byStatus = await this.prisma.financingRequest.groupBy({
          by: ['status'],
          where: { tenantId },
          _count: true,
        });
        return { byStatus };
      }
      default:
        return { error: 'Unknown report key', available: ['sales', 'inventory', 'customers', 'collections', 'financing'] };
    }
  }
}
