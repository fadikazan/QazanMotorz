import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancingQuoteDto } from './dto/financing.dto';
import { CreateFinancingRequestDto, UpdateFinancingStatusDto } from './dto/financing-request.dto';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { fetchPartnerQuote } from './partner.adapter';
import { NotificationsService } from '../notifications/notifications.service';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class FinancingService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private queue: QueueService,
  ) {}

  async getPartners(tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const partners = await this.prisma.financingPartner.findMany({
      where: { tenantId: tenant.id, isActive: true },
    });

    return partners.map((p) => ({
      id: p.id,
      name: p.name,
      type: p.type,
      minDownPaymentPct: Number(p.minDownPaymentPct),
      availableTerms: p.availableTerms,
      profitRate: p.profitRate ? Number(p.profitRate) : null,
      adminFee: p.adminFee ? Number(p.adminFee) : null,
    }));
  }

  async quote(dto: FinancingQuoteDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    let rate = 0.09;
    let adminFee = 0;
    let source = 'internal_estimate';

    if (dto.partnerId) {
      const partner = await this.prisma.financingPartner.findFirst({
        where: { id: dto.partnerId, tenantId: tenant.id, isActive: true },
      });
      if (partner) {
        rate = partner.profitRate != null ? Number(partner.profitRate) : rate;
        adminFee = partner.adminFee != null ? Number(partner.adminFee) : 0;
        source = partner.apiEndpoint ? 'partner_api' : 'partner_config';
        if (partner.apiEndpoint) {
          const partnerQuote = await fetchPartnerQuote(partner.apiEndpoint, dto);
          if (partnerQuote) {
            return {
              monthlyInstallment: Math.round(partnerQuote.monthlyInstallment * 100) / 100,
              totalCost: Math.round(partnerQuote.totalCost * 100) / 100,
              principal: Math.round((dto.carValue - dto.downPayment) * 100) / 100,
              rate: partnerQuote.rate,
              fees: partnerQuote.fees,
              currency: tenant.currency,
              source: 'partner_api',
            };
          }
        }
      }
    }

    const principal = dto.carValue - dto.downPayment;
    const monthlyRate = rate / 12;
    const n = dto.months;

    let monthlyInstallment: number;
    if (monthlyRate === 0) {
      monthlyInstallment = principal / n;
    } else {
      monthlyInstallment =
        (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
        (Math.pow(1 + monthlyRate, n) - 1);
    }

    const totalCost = monthlyInstallment * n + dto.downPayment + adminFee;

    return {
      monthlyInstallment: Math.round(monthlyInstallment * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      rate,
      fees: adminFee,
      currency: tenant.currency,
      source,
    };
  }

  async createRequest(dto: CreateFinancingRequestDto, createdBy?: string) {
    const tenantId = await getTenantId(this.prisma);
    const quote = await this.quote({
      carValue: dto.carValue,
      downPayment: dto.downPayment,
      months: dto.months,
      partnerId: dto.partnerId,
    });
    return this.prisma.financingRequest.create({
      data: {
        tenantId,
        customerId: dto.customerId,
        carId: dto.carId,
        partnerId: dto.partnerId,
        carValue: dto.carValue,
        downPayment: dto.downPayment,
        months: dto.months,
        monthlyInstallment: quote.monthlyInstallment,
        rate: quote.rate,
        fees: quote.fees,
        monthlyIncome: dto.monthlyIncome,
        employer: dto.employer,
        status: 'submitted',
        createdBy,
      },
      include: { customer: true, car: { include: { make: true, model: true } }, partner: true },
    });
  }

  async listRequests(page = 1, limit = 20, status?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = { tenantId, ...(status && { status: status as never }) };
    const [data, total] = await Promise.all([
      this.prisma.financingRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: true,
          car: { include: { make: true, model: true } },
          partner: true,
        },
      }),
      this.prisma.financingRequest.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async getRequest(id: string) {
    const req = await this.prisma.financingRequest.findUnique({
      where: { id },
      include: { customer: true, car: true, partner: true, documents: true },
    });
    if (!req) throw new NotFoundException('Financing request not found');
    return req;
  }

  async updateRequestStatus(id: string, dto: UpdateFinancingStatusDto) {
    const updated = await this.prisma.financingRequest.update({
      where: { id },
      data: { status: dto.status as never, decisionNotes: dto.decisionNotes },
      include: { customer: true },
    });
    if (['approved', 'rejected'].includes(dto.status) && updated.customerId) {
      await this.notifications.send({
        channel: 'inapp',
        templateKey: `financing_${dto.status}`,
        eventType: `financing_${dto.status}`,
        customerId: updated.customerId,
        payload: { requestId: id, status: dto.status },
      });
      await this.queue.enqueueNotification(`financing_${dto.status}`, {
        customerId: updated.customerId,
        requestId: id,
      });
    }
    return updated;
  }
}
