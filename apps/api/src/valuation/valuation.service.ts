import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ValuationCondition } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import {
  CreateValuationGuideDto,
  CreateValuationRequestDto,
  EstimateValuationDto,
  UpdateValuationGuideDto,
  UpdateValuationRequestDto,
} from './dto/valuation.dto';
import { notifyNewLead } from '../crm/request-types';

function isHttpUrl(url: string) {
  return /^https?:\/\//i.test(url) || url.startsWith('/uploads/');
}

const CONDITION_FACTOR: Record<ValuationCondition, number> = {
  excellent: 1,
  good: 0.92,
  fair: 0.8,
  poor: 0.65,
};

/** هامش المعرض من سعر السوق → عرض الاستبدال */
const TRADE_IN_MARGIN = 0.12;
const RANGE_PCT = 0.05;
const VALID_HOURS = 48;

@Injectable()
export class ValuationService {
  constructor(private prisma: PrismaService) {}

  async estimate(dto: EstimateValuationDto) {
    const tenantId = await getTenantId(this.prisma);
    const market = await this.resolveMarketPrice(tenantId, dto);
    const conditionFactor = CONDITION_FACTOR[dto.condition] ?? 0.92;
    const mileageFactor = this.mileageFactor(dto.year, dto.mileage);
    const mid = Math.round(market * conditionFactor * mileageFactor * (1 - TRADE_IN_MARGIN));
    const low = Math.round(mid * (1 - RANGE_PCT));
    const high = Math.round(mid * (1 + RANGE_PCT));
    const expiresAt = new Date(Date.now() + VALID_HOURS * 60 * 60 * 1000);

    const tradeInOptions = await this.suggestTradeIns(tenantId, mid);

    return {
      estimateLow: low,
      estimateMid: mid,
      estimateHigh: high,
      currency: 'JOD',
      marketPrice: Math.round(market),
      validHours: VALID_HOURS,
      expiresAt: expiresAt.toISOString(),
      source: market > 0 ? ('guide_or_inventory' as const) : ('fallback' as const),
      disclaimerAr:
        'تقدير أولي صالح 48 ساعة، مشروط بالفحص والصور. العرض النهائي بعد معاينة المعرض.',
      disclaimerEn:
        'Preliminary estimate valid 48 hours, subject to inspection. Final offer after showroom check.',
      tradeInOptions,
    };
  }

  async createRequest(dto: CreateValuationRequestDto) {
    const tenantId = await getTenantId(this.prisma);
    const estimate = await this.estimate(dto);

    const exteriorImages = (dto.exteriorImages ?? []).filter(isHttpUrl);
    const interiorImages = (dto.interiorImages ?? []).filter(isHttpUrl);
    const inspectionImages = (dto.inspectionImages ?? []).filter(isHttpUrl);
    if (exteriorImages.length < 2 || interiorImages.length < 2) {
      throw new BadRequestException(
        'مطلوب صورتان على الأقل للخارج وصورتان للداخل لتقييم احترافي',
      );
    }

    if (dto.tradeInCarId) {
      const car = await this.prisma.car.findFirst({
        where: { id: dto.tradeInCarId, tenantId, status: 'available', deletedAt: null },
      });
      if (!car) throw new NotFoundException('Trade-in target car not found');
    }

    const detailNote = [
      `تقييم: ${dto.makeName} ${dto.modelName} ${dto.year}`,
      dto.trimName && `فئة: ${dto.trimName}`,
      dto.plateNumber && `لوحة: ${dto.plateNumber}`,
      dto.city && `مدينة: ${dto.city}`,
      dto.hasAccident ? 'حادث: نعم' : 'حادث: لا',
    ]
      .filter(Boolean)
      .join(' · ');

    const customer = await this.prisma.customer.create({
      data: {
        tenantId,
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email,
        source: 'website',
        status: 'lead',
        notes: detailNote,
      },
    });

    const lead = await this.prisma.lead.create({
      data: {
        tenantId,
        customerId: customer.id,
        carId: dto.tradeInCarId,
        source: 'website',
        requestType: 'valuation',
        interestNote: detailNote,
        stage: 'new',
        expectedValue: estimate.estimateMid,
      },
    });
    await notifyNewLead(this.prisma, lead, [dto.fullName, dto.phone, detailNote]);

    const request = await this.prisma.valuationRequest.create({
      data: {
        tenantId,
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email,
        makeName: dto.makeName.trim(),
        modelName: dto.modelName.trim(),
        trimName: dto.trimName?.trim() || null,
        year: dto.year,
        mileage: dto.mileage,
        condition: dto.condition,
        colorExterior: dto.colorExterior?.trim() || null,
        colorInterior: dto.colorInterior?.trim() || null,
        fuelType: dto.fuelType || null,
        transmission: dto.transmission || null,
        bodyType: dto.bodyType || null,
        plateNumber: dto.plateNumber?.trim() || null,
        vin: dto.vin?.trim() || null,
        city: dto.city?.trim() || null,
        hasAccident: Boolean(dto.hasAccident),
        keysCount: dto.keysCount ?? 1,
        exteriorImages,
        interiorImages,
        inspectionImages,
        notes: dto.notes,
        estimateLow: estimate.estimateLow,
        estimateMid: estimate.estimateMid,
        estimateHigh: estimate.estimateHigh,
        currency: 'JOD',
        tradeInCarId: dto.tradeInCarId,
        expiresAt: new Date(estimate.expiresAt),
        customerId: customer.id,
        leadId: lead.id,
        status: 'new',
      },
      include: {
        tradeInCar: { include: { make: true, model: true, images: { where: { isCover: true }, take: 1 } } },
      },
    });

    return {
      id: request.id,
      ...estimate,
      status: request.status,
      tradeInCarId: request.tradeInCarId,
      customerId: customer.id,
      leadId: lead.id,
      exteriorImages: request.exteriorImages,
      interiorImages: request.interiorImages,
      inspectionImages: request.inspectionImages,
    };
  }

  async listRequests(page = 1, limit = 30, status?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = {
      tenantId,
      ...(status ? { status: status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.valuationRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          tradeInCar: { include: { make: true, model: true } },
        },
      }),
      this.prisma.valuationRequest.count({ where }),
    ]);
    return {
      data: data.map((r) => ({
        ...r,
        estimateLow: Number(r.estimateLow),
        estimateMid: Number(r.estimateMid),
        estimateHigh: Number(r.estimateHigh),
        finalOffer: r.finalOffer != null ? Number(r.finalOffer) : null,
        tradeInCar: r.tradeInCar
          ? {
              id: r.tradeInCar.id,
              title: `${r.tradeInCar.make.name} ${r.tradeInCar.model.name} ${r.tradeInCar.year}`,
              cashPrice: Number(r.tradeInCar.cashPrice),
            }
          : null,
      })),
      meta: paginatedMeta(total, p, l),
    };
  }

  async updateRequest(id: string, dto: UpdateValuationRequestDto) {
    const existing = await this.prisma.valuationRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Valuation request not found');
    const inspectionImages =
      dto.inspectionImages !== undefined
        ? dto.inspectionImages.filter(isHttpUrl)
        : undefined;
    const updated = await this.prisma.valuationRequest.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.finalOffer !== undefined && { finalOffer: dto.finalOffer }),
        ...(dto.adminNotes !== undefined && { adminNotes: dto.adminNotes }),
        ...(inspectionImages !== undefined && { inspectionImages }),
      },
    });
    return {
      ...updated,
      estimateLow: Number(updated.estimateLow),
      estimateMid: Number(updated.estimateMid),
      estimateHigh: Number(updated.estimateHigh),
      finalOffer: updated.finalOffer != null ? Number(updated.finalOffer) : null,
    };
  }

  async listGuides() {
    const tenantId = await getTenantId(this.prisma);
    const rows = await this.prisma.valuationGuide.findMany({
      where: { tenantId },
      orderBy: [{ makeName: 'asc' }, { modelName: 'asc' }, { yearFrom: 'desc' }],
    });
    return rows.map((g) => ({
      ...g,
      marketPrice: Number(g.marketPrice),
    }));
  }

  async createGuide(dto: CreateValuationGuideDto) {
    const tenantId = await getTenantId(this.prisma);
    const yearFrom = Math.min(dto.yearFrom, dto.yearTo);
    const yearTo = Math.max(dto.yearFrom, dto.yearTo);
    const g = await this.prisma.valuationGuide.create({
      data: {
        tenantId,
        makeName: dto.makeName.trim(),
        modelName: dto.modelName.trim(),
        yearFrom,
        yearTo,
        marketPrice: dto.marketPrice,
        notes: dto.notes,
        active: dto.active ?? true,
        currency: 'JOD',
      },
    });
    return { ...g, marketPrice: Number(g.marketPrice) };
  }

  async updateGuide(id: string, dto: UpdateValuationGuideDto) {
    const existing = await this.prisma.valuationGuide.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Guide not found');
    const yearFrom =
      dto.yearFrom !== undefined || dto.yearTo !== undefined
        ? Math.min(dto.yearFrom ?? existing.yearFrom, dto.yearTo ?? existing.yearTo)
        : undefined;
    const yearTo =
      dto.yearFrom !== undefined || dto.yearTo !== undefined
        ? Math.max(dto.yearFrom ?? existing.yearFrom, dto.yearTo ?? existing.yearTo)
        : undefined;
    const g = await this.prisma.valuationGuide.update({
      where: { id },
      data: {
        ...(dto.makeName !== undefined && { makeName: dto.makeName.trim() }),
        ...(dto.modelName !== undefined && { modelName: dto.modelName.trim() }),
        ...(yearFrom !== undefined && { yearFrom }),
        ...(yearTo !== undefined && { yearTo }),
        ...(dto.marketPrice !== undefined && { marketPrice: dto.marketPrice }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
        ...(dto.active !== undefined && { active: dto.active }),
      },
    });
    return { ...g, marketPrice: Number(g.marketPrice) };
  }

  async deleteGuide(id: string) {
    const existing = await this.prisma.valuationGuide.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Guide not found');
    await this.prisma.valuationGuide.delete({ where: { id } });
    return { ok: true };
  }

  async seedDefaultGuides() {
    const tenantId = await getTenantId(this.prisma);
    const count = await this.prisma.valuationGuide.count({ where: { tenantId } });
    if (count > 0) return { seeded: 0, message: 'Guides already exist' };

    const defaults = [
      { makeName: 'BYD', modelName: 'Yuan Plus', yearFrom: 2022, yearTo: 2024, marketPrice: 18500 },
      { makeName: 'BYD', modelName: 'Atto 3', yearFrom: 2022, yearTo: 2024, marketPrice: 17500 },
      { makeName: 'Toyota', modelName: 'Corolla', yearFrom: 2019, yearTo: 2022, marketPrice: 14500 },
      { makeName: 'Toyota', modelName: 'RAV4', yearFrom: 2019, yearTo: 2022, marketPrice: 22000 },
      { makeName: 'Hyundai', modelName: 'Tucson', yearFrom: 2020, yearTo: 2023, marketPrice: 19000 },
      { makeName: 'Kia', modelName: 'Sportage', yearFrom: 2020, yearTo: 2023, marketPrice: 18500 },
      { makeName: 'Nissan', modelName: 'Sunny', yearFrom: 2018, yearTo: 2022, marketPrice: 9500 },
      { makeName: 'Mercedes-Benz', modelName: 'C-Class', yearFrom: 2018, yearTo: 2021, marketPrice: 28000 },
    ];

    await this.prisma.valuationGuide.createMany({
      data: defaults.map((d) => ({
        tenantId,
        ...d,
        currency: 'JOD' as const,
        active: true,
      })),
    });
    return { seeded: defaults.length };
  }

  private async resolveMarketPrice(tenantId: string, dto: EstimateValuationDto): Promise<number> {
    const make = dto.makeName.trim().toLowerCase();
    const model = dto.modelName.trim().toLowerCase();

    const guides = await this.prisma.valuationGuide.findMany({
      where: {
        tenantId,
        active: true,
        yearFrom: { lte: dto.year },
        yearTo: { gte: dto.year },
      },
    });

    const guide = guides.find(
      (g) => g.makeName.toLowerCase() === make && g.modelName.toLowerCase() === model,
    );
    if (guide) return Number(guide.marketPrice);

    const loose = guides.find(
      (g) =>
        g.makeName.toLowerCase() === make &&
        (g.modelName.toLowerCase().includes(model) || model.includes(g.modelName.toLowerCase())),
    );
    if (loose) return Number(loose.marketPrice);

    const inventory = await this.prisma.car.findMany({
      where: {
        tenantId,
        deletedAt: null,
        status: { in: ['available', 'sold', 'reserved'] },
        year: { gte: dto.year - 2, lte: dto.year + 2 },
        make: { name: { equals: dto.makeName.trim(), mode: 'insensitive' } },
        model: { name: { equals: dto.modelName.trim(), mode: 'insensitive' } },
      },
      select: { cashPrice: true },
      take: 20,
    });
    if (inventory.length) {
      const avg =
        inventory.reduce((s, c) => s + Number(c.cashPrice), 0) / inventory.length;
      return avg;
    }

    // fallback تقريبي لسوق الأردن
    const age = Math.max(0, new Date().getFullYear() - dto.year);
    const base = 14000;
    return Math.max(2500, Math.round(base * Math.max(0.35, 1 - age * 0.07)));
  }

  private mileageFactor(year: number, mileage: number): number {
    const age = Math.max(1, new Date().getFullYear() - year);
    const expected = age * 15000;
    if (mileage <= expected) return 1;
    const over = mileage - expected;
    const penalty = Math.min(0.25, (over / 100000) * 0.15);
    return Math.max(0.7, 1 - penalty);
  }

  private async suggestTradeIns(tenantId: string, tradeInMid: number) {
    const cars = await this.prisma.car.findMany({
      where: {
        tenantId,
        status: 'available',
        deletedAt: null,
      },
      take: 12,
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        make: true,
        model: true,
        images: { where: { isCover: true }, take: 1 },
      },
    });

    return cars
      .map((c) => {
        const cashPrice = Number(c.cashPrice);
        const difference = Math.max(0, cashPrice - tradeInMid);
        return {
          id: c.id,
          title: `${c.make.name} ${c.model.name} ${c.year}`,
          year: c.year,
          cashPrice,
          currency: c.currency,
          cover: c.images[0]?.url ?? null,
          difference,
          tradeInCredit: tradeInMid,
        };
      })
      .sort((a, b) => a.difference - b.difference)
      .slice(0, 6);
  }
}
