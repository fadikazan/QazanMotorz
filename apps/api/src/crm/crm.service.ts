import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import {
  CreateCustomerDto,
  CreateLeadDto,
  CreateInteractionDto,
  UpdateLeadStageDto,
  UpdateLeadDto,
  AssignLeadDto,
  LeadInboxQueryDto,
} from './dto/crm.dto';
import { LEAD_REQUEST_TYPES, LEAD_STATUS_STAGES, notifyNewLead } from './request-types';

const INBOX_PAGE_SIZE = 30;

/** تصنيف الطلبات القديمة (قبل حقل النوع) من نص الاهتمام الذي يكتبه الموقع */
const LEGACY_NOTE_PREFIXES: Array<[string, string]> = [
  ['طلب معاينة', 'booking'],
  ['حجز معاينة', 'booking'],
  ['طلب شراء', 'purchase'],
  ['عرض سيارة للبيع', 'sell'],
  ['ندوّر لك', 'find_car'],
  ['طلب تمويل', 'financing'],
  ['مهتم بـ', 'whatsapp'],
  ['تواصل عبر واتساب', 'whatsapp'],
];
const CONTACT_NOTE_PREFIX = 'رسالة من صفحة اتصل بنا';

@Injectable()
export class CrmService implements OnModuleInit {
  private readonly logger = new Logger(CrmService.name);

  constructor(private prisma: PrismaService) {}

  onModuleInit() {
    void this.classifyLegacyRequests().catch((e) => this.logger.warn(`legacy requests: ${e}`));
  }

  /** يُصنّف الطلبات بلا نوع، ويحوّل رسائل «اتصل بنا» القديمة (زبون بلا طلب) إلى طلبات — يمس السجلات الناقصة فقط */
  private async classifyLegacyRequests() {
    for (const [prefix, requestType] of LEGACY_NOTE_PREFIXES) {
      await this.prisma.lead.updateMany({
        where: { requestType: null, interestNote: { startsWith: prefix } },
        data: { requestType },
      });
    }
    await this.prisma.lead.updateMany({
      where: { requestType: null, source: 'whatsapp' },
      data: { requestType: 'whatsapp' },
    });
    const untyped = new Set(
      (await this.prisma.lead.findMany({ where: { requestType: null }, select: { id: true } })).map((l) => l.id),
    );
    const valuationLeads = (
      await this.prisma.valuationRequest.findMany({
        where: { leadId: { not: null } },
        select: { leadId: true, makeName: true, modelName: true, year: true },
      })
    ).filter((v) => untyped.has(v.leadId!));
    for (const v of valuationLeads) {
      await this.prisma.lead.update({
        where: { id: v.leadId! },
        data: { requestType: 'valuation', interestNote: `تقييم: ${v.makeName} ${v.modelName} ${v.year}` },
      });
    }
    const orphanContacts = await this.prisma.customer.findMany({
      where: { deletedAt: null, notes: { startsWith: CONTACT_NOTE_PREFIX }, leads: { none: {} } },
      select: { id: true, tenantId: true, notes: true, createdAt: true },
    });
    for (const c of orphanContacts) {
      await this.prisma.lead.create({
        data: {
          tenantId: c.tenantId,
          customerId: c.id,
          source: 'website',
          requestType: 'contact',
          interestNote: c.notes,
          stage: 'new',
          createdAt: c.createdAt,
        },
      });
    }
  }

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
        requestType: dto.requestType ?? (dto.source === 'whatsapp' ? 'whatsapp' : null),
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
    await notifyNewLead(this.prisma, lead, [lead.customer.fullName, lead.customer.phone, dto.interestNote]);
    return lead;
  }

  /** صندوق الطلبات: كل طلبات الموقع بنوعها ومرحلتها، مع عدّادات الجديد لكل نوع */
  async inbox(query: LeadInboxQueryDto) {
    const tenantId = await getTenantId(this.prisma);
    const status = query.status ?? 'new';
    const page = Math.max(1, Number(query.page) || 1);
    const q = query.q?.trim();
    const base: Prisma.LeadWhereInput = {
      tenantId,
      deletedAt: null,
      ...(q && {
        customer: {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q.replace(/\D/g, '') || q } },
          ],
        },
      }),
    };
    const stageWhere = (s: keyof typeof LEAD_STATUS_STAGES | 'all'): Prisma.LeadWhereInput =>
      s === 'all' ? {} : { stage: { in: [...LEAD_STATUS_STAGES[s]] } };
    const where: Prisma.LeadWhereInput = {
      ...base,
      ...stageWhere(status),
      ...(query.type && { requestType: query.type }),
    };
    const [data, total, byTypeRows, byStatus] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        skip: (page - 1) * INBOX_PAGE_SIZE,
        take: INBOX_PAGE_SIZE,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, fullName: true, phone: true, email: true, notes: true } },
          car: {
            select: {
              id: true,
              year: true,
              make: { select: { name: true } },
              model: { select: { name: true } },
              images: { where: { isCover: true }, take: 1, select: { url: true } },
            },
          },
          assignee: { select: { id: true, fullName: true } },
          interactions: {
            orderBy: { occurredAt: 'desc' },
            take: 10,
            select: { id: true, type: true, summary: true, occurredAt: true },
          },
        },
      }),
      this.prisma.lead.count({ where }),
      this.prisma.lead.groupBy({
        by: ['requestType'],
        where: { ...base, ...stageWhere(status) },
        _count: { _all: true },
      }),
      Promise.all(
        (['new', 'active', 'closed', 'all'] as const).map((s) =>
          this.prisma.lead.count({
            where: { ...base, ...stageWhere(s), ...(query.type && { requestType: query.type }) },
          }),
        ),
      ),
    ]);
    return {
      data,
      meta: paginatedMeta(total, page, INBOX_PAGE_SIZE),
      types: LEAD_REQUEST_TYPES,
      counts: {
        byType: Object.fromEntries(byTypeRows.map((r) => [r.requestType ?? 'other', r._count._all])),
        byStatus: { new: byStatus[0], active: byStatus[1], closed: byStatus[2], all: byStatus[3] },
      },
    };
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
