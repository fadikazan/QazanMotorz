import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import {
  CreateCustomerDto,
  CreateLeadDto,
  CreateInteractionDto,
  UpdateLeadStageDto,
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

  async listLeads(page = 1, limit = 50, stage?: string, assignedTo?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = {
      tenantId,
      deletedAt: null,
      ...(stage && { stage: stage as never }),
      ...(assignedTo && { assignedTo }),
    };
    const [data, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: {
          customer: true,
          car: { include: { make: true, model: true } },
          assignee: { select: { id: true, fullName: true } },
        },
      }),
      this.prisma.lead.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async createLead(dto: CreateLeadDto) {
    const tenantId = await getTenantId(this.prisma);
    return this.prisma.lead.create({
      data: { tenantId, ...dto, stage: 'new' },
      include: { customer: true, car: true },
    });
  }

  async updateLeadStage(id: string, dto: UpdateLeadStageDto) {
    return this.prisma.lead.update({
      where: { id },
      data: { stage: dto.stage, lostReason: dto.lostReason },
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
