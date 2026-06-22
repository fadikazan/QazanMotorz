import { Injectable, NotFoundException } from '@nestjs/common';
import { ContractType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { getTenant, getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { CreateContractDto } from './dto/contract.dto';
import { createHash } from 'crypto';

const TYPE_PREFIX: Record<ContractType, string> = {
  sale: 'SAL',
  installment: 'INS',
  brokerage: 'BRK',
  listing: 'LST',
  reservation: 'RSV',
};

@Injectable()
export class ContractsService {
  constructor(private prisma: PrismaService) {}

  private async nextNumber(type: ContractType) {
    const tenant = await getTenant(this.prisma);
    const prefix = TYPE_PREFIX[type];
    const year = new Date().getFullYear();
    const count = await this.prisma.contract.count({
      where: { tenantId: tenant.id, type, createdAt: { gte: new Date(`${year}-01-01`) } },
    });
    return `${prefix}-${tenant.country}-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  async create(dto: CreateContractDto, createdBy?: string) {
    const tenant = await getTenant(this.prisma);
    const contractNumber = await this.nextNumber(dto.type);
    const template = await this.prisma.contractTemplate.findFirst({
      where: { tenantId: tenant.id, type: dto.type, isActive: true },
    });
    const body = template?.body ?? `<h1>عقد ${dto.type}</h1><p>رقم: ${contractNumber}</p>`;
    const contract = await this.prisma.contract.create({
      data: {
        tenantId: tenant.id,
        contractNumber,
        type: dto.type,
        customerId: dto.customerId,
        ownerId: dto.ownerId,
        carId: dto.carId,
        financingRequestId: dto.financingRequestId,
        totalAmount: dto.totalAmount,
        downPayment: dto.downPayment,
        currency: tenant.currency,
        templateId: template?.id,
        status: 'draft',
        createdBy,
      },
      include: { customer: true, car: true },
    });
    await this.prisma.contractFile.create({
      data: {
        contractId: contract.id,
        fileUrl: `data:text/html;base64,${Buffer.from(body).toString('base64')}`,
        version: 1,
        hash: createHash('sha256').update(body).digest('hex'),
      },
    });
    return contract;
  }

  async list(page = 1, limit = 20, status?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = { tenantId, ...(status && { status: status as never }) };
    const [data, total] = await Promise.all([
      this.prisma.contract.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { customer: true, car: { include: { make: true, model: true } } },
      }),
      this.prisma.contract.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async get(id: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: { files: true, signatures: true, customer: true, car: true },
    });
    if (!contract) throw new NotFoundException('Contract not found');
    return contract;
  }

  async sign(id: string, ip?: string) {
    const contract = await this.get(id);
    const hash = createHash('sha256').update(`${contract.id}-${Date.now()}`).digest('hex');
    await this.prisma.contractSignature.create({
      data: {
        contractId: id,
        signerType: 'customer',
        method: 'otp',
        otpVerified: true,
        ip,
      },
    });
    return this.prisma.contract.update({
      where: { id },
      data: { status: 'signed', signedAt: new Date(), signedIp: ip, signatureHash: hash },
    });
  }

  async generateInstallmentPlan(contractId: string, months: number) {
    const contract = await this.get(contractId);
    if (!contract.totalAmount || !contract.downPayment) {
      throw new NotFoundException('Contract missing amounts');
    }
    const principal = Number(contract.totalAmount) - Number(contract.downPayment);
    const monthlyAmount = principal / months;
    const plan = await this.prisma.installmentPlan.create({
      data: {
        tenantId: contract.tenantId,
        contractId,
        principal,
        totalWithProfit: Number(contract.totalAmount),
        months,
        monthlyAmount,
        startDate: new Date(),
        status: 'active',
      },
    });
    const installments = [];
    for (let i = 1; i <= months; i++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);
      installments.push(
        this.prisma.installment.create({
          data: {
            planId: plan.id,
            seqNo: i,
            dueDate,
            amount: monthlyAmount,
            status: 'pending',
          },
        }),
      );
    }
    await Promise.all(installments);
    await this.prisma.contract.update({ where: { id: contractId }, data: { status: 'active' } });
    return this.prisma.installmentPlan.findUnique({
      where: { id: plan.id },
      include: { installments: { orderBy: { seqNo: 'asc' } } },
    });
  }
}
