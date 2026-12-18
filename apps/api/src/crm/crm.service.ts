import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import {
  CreateCustomerDto,
  CreateLeadDto,
  CreateInteractionDto,
  UpdateLeadStageDto,
  UpdateLeadDto,
  AssignLeadDto,
} from './dto/crm.dto';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  async listCustomers(page = 1, limit = 20, search?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = {
      tenantId,
      deletedAt: null,
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };
    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { assignee: { select: { id: true, fullName: true } } },
      }),
      this.prisma.customer.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async getCustomer(id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignee: { select: { id: true, fullName: true } },
        leads: { include: { car: { include: { make: true, model: true } } } },
        interactions: { orderBy: { occurredAt: 'desc' }, take: 50 },
      },
    });
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }

  async createCustomer(dto: CreateCustomerDto) {
    const tenantId = await getTenantId(this.prisma);
    return this.prisma.customer.create({
      data: { tenantId, ...dto, status: 'lead' },
    });
  }

  async listLeads(
    page = 1,
    limit = 50,
    stage?: string,
    assignedTo?: string,
    source?: string,
    prospectsOnly?: boolean,
  ) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = {
      tenantId,
      deletedAt: null,
      ...(assignedTo && { assignedTo }),
      ...(source && { source: source as never }),
      ...(stage
        ? { stage: stage as never }
        : prospectsOnly
          ? { stage: { notIn: ['won', 'lost'] as never[] } }
          : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        skip,
        take,
        orderBy: [{ nextFollowupAt: 'asc' }, { updatedAt: 'desc' }],
        include: {
          customer: true,
          car: { include: { make: true, model: true, images: { where: { isCover: true }, take: 1 } } },
          assignee: { select: { id: true, fullName: true } },
          interactions: { orderBy: { occurredAt: 'desc' }, take: 3 },
        },
      }),
      this.prisma.lead.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async createLead(dto: CreateLeadDto) {
    const tenantId = await getTenantId(this.prisma);
    const defaultFollowup =
      dto.nextFollowupAt ??
      (dto.source === 'whatsapp'
        ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        : undefined);
    const lead = await this.prisma.lead.create({
      data: {
        tenantId,
        customerId: dto.customerId,
        carId: dto.carId,
        source: dto.source ?? 'website',
        interestLevel: dto.interestLevel ?? (dto.source === 'whatsapp' ? 'warm' : 'unknown'),
        interestNote: dto.interestNote,
        expectedValue: dto.expectedValue,
        nextFollowupAt: defaultFollowup ? new Date(defaultFollowup) : null,
        stage: 'new',
      },
      include: {
        customer: true,
        car: { include: { make: true, model: true } },
      },
    });
    // تنبيه داخلي لكل الموظفين (userId فارغ) — يظهر في الإشعارات وعدّاد العملاء
    await this.prisma.notification
      .create({
        data: {
          tenantId,
          channel: 'inapp',
          templateKey: 'new_lead',
          eventType: 'new_lead',
          status: 'sent',
          sentAt: new Date(),
          customerId: lead.customerId,
          payload: {
            leadId: lead.id,
            message: [lead.customer.fullName, lead.customer.phone, dto.interestNote]
              .filter(Boolean)
              .join(' — '),
          },
        },
      })
      .catch(() => undefined);
    return lead;
  }

  async newLeadsCount() {
    const tenantId = await getTenantId(this.prisma);
    const count = await this.prisma.lead.count({
      where: { tenantId, stage: 'new', deletedAt: null },
    });
    return { count };
  }

  async updateLeadStage(id: string, dto: UpdateLeadStageDto) {
    return this.prisma.lead.update({
      where: { id },
      data: { stage: dto.stage, lostReason: dto.lostReason },
    });
  }

  async updateLead(id: string, dto: UpdateLeadDto) {
    const existing = await this.prisma.lead.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({
      where: { id },
      data: {
        ...(dto.stage !== undefined && { stage: dto.stage }),
        ...(dto.carId !== undefined && {
          carId: dto.carId === '' || dto.carId === 'null' ? null : dto.carId,
        }),
        ...(dto.interestLevel !== undefined && { interestLevel: dto.interestLevel }),
        ...(dto.interestNote !== undefined && { interestNote: dto.interestNote }),
        ...(dto.nextFollowupAt !== undefined && {
          nextFollowupAt: dto.nextFollowupAt ? new Date(dto.nextFollowupAt) : null,
        }),
        ...(dto.lostReason !== undefined && { lostReason: dto.lostReason }),
        ...(dto.expectedValue !== undefined && { expectedValue: dto.expectedValue }),
      },
      include: {
        customer: true,
        car: { include: { make: true, model: true } },
      },
    });
  }

  async assignLead(id: string, dto: AssignLeadDto) {
    const lead = await this.prisma.lead.update({
      where: { id },
      data: { assignedTo: dto.userId },
    });
    await this.prisma.customer.update({
      where: { id: lead.customerId },
      data: { assignedTo: dto.userId },
    });
    return lead;
  }

  async addInteraction(leadId: string, dto: CreateInteractionDto, userId?: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.interaction.create({
      data: {
        leadId,
        customerId: lead.customerId,
        type: dto.type as never,
        direction: (dto.direction ?? 'out') as never,
        summary: dto.summary,
        outcome: dto.outcome,
        occurredAt: new Date(),
        createdBy: userId,
      },
    });
  }

  async kanban() {
    const tenantId = await getTenantId(this.prisma);
    const stages = ['new', 'contacted', 'qualified', 'offer', 'negotiation', 'won', 'lost'] as const;
    const result: Record<string, unknown[]> = {};
    for (const stage of stages) {
      result[stage] = await this.prisma.lead.findMany({
        where: { tenantId, stage, deletedAt: null },
        take: 20,
        orderBy: { updatedAt: 'desc' },
        include: {
          customer: { select: { fullName: true, phone: true } },
          car: { include: { make: true, model: true } },
        },
      });
    }
    return result;
  }
}
