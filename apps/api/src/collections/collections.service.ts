import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenant, getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { RecordPaymentDto } from './dto/collection.dto';

@Injectable()
export class CollectionsService {
  constructor(private prisma: PrismaService) {}

  async listInstallments(status?: string, page = 1, limit = 50) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = {
      ...(status && { status: status as never }),
      plan: { tenantId },
    };
    const [data, total] = await Promise.all([
      this.prisma.installment.findMany({
        where,
        skip,
        take,
        orderBy: { dueDate: 'asc' },
        include: {
          plan: { include: { contract: { include: { customer: true, car: true } } } },
        },
      }),
      this.prisma.installment.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async listOverdue() {
    const tenantId = await getTenantId(this.prisma);
    const now = new Date();
    return this.prisma.installment.findMany({
      where: {
        status: { in: ['pending', 'overdue', 'partial'] },
        dueDate: { lt: now },
        plan: { tenantId },
      },
      orderBy: { dueDate: 'asc' },
      include: {
        plan: { include: { contract: { include: { customer: true } } } },
      },
    });
  }

  async recordPayment(dto: RecordPaymentDto, receivedBy?: string) {
    const tenant = await getTenant(this.prisma);
    const payment = await this.prisma.payment.create({
      data: {
        tenantId: tenant.id,
        installmentId: dto.installmentId,
        contractId: dto.contractId,
        amount: dto.amount,
        currency: tenant.currency,
        method: dto.method,
        reference: dto.reference,
        receivedBy,
      },
    });

    if (dto.installmentId) {
      const inst = await this.prisma.installment.findUnique({ where: { id: dto.installmentId } });
      if (inst) {
        const paidAmount = Number(inst.paidAmount) + dto.amount;
        const status = paidAmount >= Number(inst.amount) ? 'paid' : 'partial';
        await this.prisma.installment.update({
          where: { id: dto.installmentId },
          data: {
            paidAmount,
            status: status as never,
            paidAt: status === 'paid' ? new Date() : inst.paidAt,
          },
        });
      }
    }

    await this.prisma.transaction.create({
      data: {
        tenantId: tenant.id,
        type: dto.installmentId ? 'installment' : 'down_payment',
        direction: 'in',
        amount: dto.amount,
        currency: tenant.currency,
        referenceType: 'payment',
        referenceId: payment.id,
        contractId: dto.contractId,
        occurredAt: new Date(),
        createdBy: receivedBy,
      },
    });

    return payment;
  }

  async markOverdue() {
    const tenantId = await getTenantId(this.prisma);
    const now = new Date();
    const policy = await this.prisma.lateFeePolicy.findFirst({
      where: { tenantId },
    });
    const result = await this.prisma.installment.updateMany({
      where: {
        status: 'pending',
        dueDate: { lt: now },
        plan: { tenantId },
      },
      data: { status: 'overdue' },
    });
    if (policy && result.count > 0) {
      const overdue = await this.prisma.installment.findMany({
        where: { status: 'overdue', plan: { tenantId } },
      });
      for (const inst of overdue) {
        const fee = policy.type === 'percent'
          ? Number(inst.amount) * (Number(policy.value) / 100)
          : Number(policy.value);
        await this.prisma.installment.update({
          where: { id: inst.id },
          data: { amount: Number(inst.amount) + fee },
        });
      }
    }
    return { updated: result.count };
  }

  async summary() {
    const tenantId = await getTenantId(this.prisma);
    const [dueToday, overdue, collectedMonth] = await Promise.all([
      this.prisma.installment.count({
        where: {
          status: 'pending',
          dueDate: { gte: new Date(new Date().setHours(0, 0, 0, 0)), lte: new Date(new Date().setHours(23, 59, 59, 999)) },
          plan: { tenantId },
        },
      }),
      this.prisma.installment.count({
        where: { status: 'overdue', plan: { tenantId } },
      }),
      this.prisma.payment.aggregate({
        where: {
          tenantId,
          receivedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        },
        _sum: { amount: true },
      }),
    ]);
    return {
      dueToday,
      overdue,
      collectedThisMonth: Number(collectedMonth._sum.amount ?? 0),
    };
  }
}
