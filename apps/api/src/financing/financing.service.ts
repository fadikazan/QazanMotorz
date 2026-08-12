import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancingQuoteDto } from './dto/financing.dto';
import { CreateFinancingRequestDto, UpdateFinancingStatusDto } from './dto/financing-request.dto';
import { UpsertFinancingPartnerDto } from './dto/partner-admin.dto';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { fetchPartnerQuote } from './partner.adapter';
import { NotificationsService } from '../notifications/notifications.service';
import { QueueService } from '../queue/queue.service';
import { slugifyPartner } from '../partners/partners-upload.util';
import { TranslateService } from '../common/translate.service';

function mapPartner(p: {
  id: string;
  name: string;
  slug: string | null;
  nameAr: string | null;
  nameEn: string | null;
  logoUrl: string | null;
  website: string | null;
  productAr: string | null;
  productEn: string | null;
  formalNameAr: string | null;
  rateFromLabelAr: string | null;
  rateFromLabelEn: string | null;
  details: string | null;
  detailsEn?: string | null;
  isHalal: boolean;
  sortOrder: number;
  type: string;
  minDownPaymentPct: { toString(): string } | number;
  availableTerms: number[];
  profitRate: { toString(): string } | number | null;
  adminFee: { toString(): string } | number | null;
  isActive: boolean;
}) {
  const nameAr = p.nameAr || p.name;
  return {
    id: p.id,
    slug: p.slug,
    name: nameAr,
    nameAr,
    nameEn: p.nameEn || nameAr,
    logoUrl: p.logoUrl,
    website: p.website,
    productAr: p.productAr,
    productEn: p.productEn,
    formalNameAr: p.formalNameAr || nameAr,
    rateFromLabelAr: p.rateFromLabelAr,
    rateFromLabelEn: p.rateFromLabelEn,
    details: p.details,
    detailsEn: p.detailsEn ?? null,
    isHalal: p.isHalal,
    sortOrder: p.sortOrder,
    type: p.type,
    minDownPaymentPct: Number(p.minDownPaymentPct),
    availableTerms: p.availableTerms,
    profitRate: p.profitRate != null ? Number(p.profitRate) : null,
    adminFee: p.adminFee != null ? Number(p.adminFee) : null,
    isActive: p.isActive,
  };
}

@Injectable()
export class FinancingService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private queue: QueueService,
    private translate: TranslateService,
  ) {}

  async getPartners(tenantSlug = 'qazan-amman', opts?: { all?: boolean }) {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const partners = await this.prisma.financingPartner.findMany({
      where: {
        tenantId: tenant.id,
        ...(opts?.all ? {} : { isActive: true }),
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return partners.map(mapPartner);
  }

  async createPartner(dto: UpsertFinancingPartnerDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    if (!dto.nameAr?.trim()) throw new BadRequestException('اسم البنك مطلوب');
    const nameAr = dto.nameAr.trim();
    const slug = dto.slug?.trim() || slugifyPartner(nameAr);
    const productAr = dto.productAr?.trim() || 'مرابحة إسلامية';
    const rateFromLabelAr = dto.rateFromLabelAr?.trim() || null;
    const details = dto.details?.trim() || null;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      productEn: productAr,
      rateFromLabelEn: rateFromLabelAr,
      detailsEn: details,
    });
    const created = await this.prisma.financingPartner.create({
      data: {
        tenantId: tenant.id,
        name: nameAr,
        slug,
        nameAr,
        nameEn: en.nameEn || nameAr,
        logoUrl: dto.logoUrl?.trim() || null,
        website: dto.website?.trim() || null,
        productAr,
        productEn: en.productEn || productAr,
        formalNameAr: (dto.formalNameAr || nameAr).trim(),
        rateFromLabelAr,
        rateFromLabelEn: en.rateFromLabelEn || rateFromLabelAr,
        details,
        detailsEn: en.detailsEn || details,
        isHalal: dto.isHalal ?? true,
        minDownPaymentPct: dto.minDownPaymentPct ?? 20,
        availableTerms: dto.availableTerms?.length ? dto.availableTerms : [12, 24, 36, 48, 60, 72, 84],
        profitRate: dto.profitRate ?? 0.049,
        adminFee: dto.adminFee ?? null,
        isActive: dto.isActive ?? false,
        sortOrder: dto.sortOrder ?? 0,
        type: 'bank',
      },
    });
    return mapPartner(created);
  }

  async updatePartner(id: string, dto: UpsertFinancingPartnerDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    const existing = await this.prisma.financingPartner.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) throw new NotFoundException('Financing partner not found');

    // تبديل الظهور فقط — بدون ترجمة
    const touchesCopy =
      dto.nameAr !== undefined ||
      dto.productAr !== undefined ||
      dto.rateFromLabelAr !== undefined ||
      dto.details !== undefined ||
      dto.formalNameAr !== undefined;
    if (!touchesCopy) {
      const updated = await this.prisma.financingPartner.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
          ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl?.trim() || null }),
          ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
          ...(dto.isHalal !== undefined && { isHalal: dto.isHalal }),
          ...(dto.minDownPaymentPct !== undefined && {
            minDownPaymentPct: dto.minDownPaymentPct,
          }),
          ...(dto.availableTerms !== undefined && { availableTerms: dto.availableTerms }),
          ...(dto.profitRate !== undefined && { profitRate: dto.profitRate }),
          ...(dto.adminFee !== undefined && { adminFee: dto.adminFee }),
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        },
      });
      return mapPartner(updated);
    }

    const nameAr = dto.nameAr?.trim() ?? existing.nameAr ?? existing.name;
    const productAr =
      dto.productAr !== undefined ? dto.productAr?.trim() || null : existing.productAr;
    const rateFromLabelAr =
      dto.rateFromLabelAr !== undefined
        ? dto.rateFromLabelAr?.trim() || null
        : existing.rateFromLabelAr;
    const details = dto.details !== undefined ? dto.details?.trim() || null : existing.details;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      productEn: productAr,
      rateFromLabelEn: rateFromLabelAr,
      detailsEn: details,
    });
    const updated = await this.prisma.financingPartner.update({
      where: { id },
      data: {
        name: nameAr,
        nameAr,
        nameEn: en.nameEn || nameAr,
        ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
        ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl?.trim() || null }),
        ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
        productAr,
        productEn: en.productEn || productAr,
        ...(dto.formalNameAr !== undefined && { formalNameAr: dto.formalNameAr?.trim() || null }),
        rateFromLabelAr,
        rateFromLabelEn: en.rateFromLabelEn || rateFromLabelAr,
        details,
        detailsEn: en.detailsEn || details,
        ...(dto.isHalal !== undefined && { isHalal: dto.isHalal }),
        ...(dto.minDownPaymentPct !== undefined && { minDownPaymentPct: dto.minDownPaymentPct }),
        ...(dto.availableTerms !== undefined && { availableTerms: dto.availableTerms }),
        ...(dto.profitRate !== undefined && { profitRate: dto.profitRate }),
        ...(dto.adminFee !== undefined && { adminFee: dto.adminFee }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
    return mapPartner(updated);
  }

  async removePartner(id: string, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    const existing = await this.prisma.financingPartner.findFirst({
      where: { id, tenantId: tenant.id },
    });
    if (!existing) throw new NotFoundException('Financing partner not found');
    // فك ربط طلبات التمويل ثم حذف البنك نهائياً
    await this.prisma.financingRequest.updateMany({
      where: { partnerId: id, tenantId: tenant.id },
      data: { partnerId: null },
    });
    await this.prisma.financingPartner.delete({ where: { id } });
    return { ok: true, id };
  }

  async quote(dto: FinancingQuoteDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    let rate = 0.049;
    let source = 'internal_estimate';

    if (dto.partnerId) {
      const partner = await this.prisma.financingPartner.findFirst({
        where: { id: dto.partnerId, tenantId: tenant.id, isActive: true },
      });
      if (partner) {
        rate = partner.profitRate != null ? Number(partner.profitRate) : rate;
        source = partner.apiEndpoint ? 'partner_api' : 'partner_config';
        if (partner.apiEndpoint) {
          const partnerQuote = await fetchPartnerQuote(partner.apiEndpoint, dto);
          if (partnerQuote) {
            return {
              monthlyInstallment: Math.round(partnerQuote.monthlyInstallment * 100) / 100,
              totalCost: Math.round(partnerQuote.totalCost * 100) / 100,
              principal: Math.round((dto.carValue - dto.downPayment) * 100) / 100,
              rate: partnerQuote.rate,
              fees: 0,
              currency: tenant.currency,
              source: 'partner_api',
            };
          }
        }
      }
    }

    // حساب مرابحة بنسبة مئوية سنوية فقط (بدون رسوم إدارية)
    const principal = Math.max(0, dto.carValue - dto.downPayment);
    const n = dto.months;
    const years = n / 12;
    const profit = principal * rate * years;
    const monthlyInstallment = n > 0 ? (principal + profit) / n : 0;
    const totalCost = monthlyInstallment * n + dto.downPayment;

    return {
      monthlyInstallment: Math.round(monthlyInstallment * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      rate,
      fees: 0,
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
