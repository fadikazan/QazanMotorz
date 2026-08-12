import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId } from '../common/helpers';
import { CollectionsService } from '../collections/collections.service';

@Injectable()
export class DashboardService {
  constructor(
    private prisma: PrismaService,
    private collections: CollectionsService,
  ) {}

  async getStats() {
    const tenantId = await getTenantId(this.prisma);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    const [
      availableCars,
      soldCars,
      newCustomers,
      newLeads,
      financingRequests,
      pendingAppointments,
      upcomingAppointments,
      collectionSummary,
      revenue,
      expenses,
    ] = await Promise.all([
      this.prisma.car.count({ where: { tenantId, status: 'available', deletedAt: null } }),
      this.prisma.car.count({ where: { tenantId, status: 'sold', deletedAt: null } }),
      this.prisma.customer.count({ where: { tenantId, createdAt: { gte: monthStart }, deletedAt: null } }),
      this.prisma.lead.count({ where: { tenantId, createdAt: { gte: monthStart }, deletedAt: null } }),
      this.prisma.financingRequest.count({ where: { tenantId, status: 'submitted' } }),
      this.prisma.appointment.count({ where: { tenantId, status: 'requested' } }),
      this.prisma.appointment.findMany({
        where: { tenantId, status: { in: ['requested', 'confirmed'] } },
        orderBy: { scheduledAt: 'asc' },
        take: 5,
        include: {
          customer: { select: { fullName: true, phone: true } },
          car: { include: { make: true, model: true } },
          branch: { select: { name: true } },
        },
      }),
      this.collections.summary(),
      this.prisma.transaction.aggregate({
        where: { tenantId, direction: 'in', occurredAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
      this.prisma.expense.aggregate({
        where: { tenantId, paidAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
    ]);

    const revenueAmount = Number(revenue._sum.amount ?? 0);
    const expenseAmount = Number(expenses._sum.amount ?? 0);

    return {
      availableCars,
      soldCars,
      newCustomers,
      newLeads,
      financingRequests,
      pendingAppointments,
      upcomingAppointments,
      overdueInstallments: collectionSummary.overdue,
      dueToday: collectionSummary.dueToday,
      collectedThisMonth: collectionSummary.collectedThisMonth,
      revenueThisMonth: revenueAmount,
      expensesThisMonth: expenseAmount,
      profitThisMonth: revenueAmount - expenseAmount,
    };
  }
}
