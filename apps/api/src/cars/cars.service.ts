import { randomUUID } from 'crypto';
import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma, CarStatus, CustomsStatus } from '@qazan/db';
import { PrismaService } from '../prisma/prisma.service';
import { SearchService } from '../search/search.service';
import { SiteFeaturesService } from '../site-features/site-features.service';
import { TranslateService } from '../common/translate.service';
import { PlatesService } from '../plates/plates.service';
import { CarFiltersDto, CreateCarDto, UpdateCarDto } from './dto/car.dto';
import { notifyNewLead } from '../crm/request-types';
import { uniqueImages } from './unique-images';
import { publicShowroomService, resolveShowroomService } from './showroom-service';

type ImageInput = {
  url: string;
  sortOrder?: number;
  isCover?: boolean;
  colorName?: string | null;
};

/** صور تخص لوناً معيّناً (+ العام/الداخلي المرتبط به) */
function imagesForExteriorColor(images: ImageInput[] | undefined, color: string): ImageInput[] {
  if (!images?.length) return [];
  const intKey = `__interior__:${color}`;
  const filtered = images.filter((img) => {
    const key = img.colorName?.trim() || '';
    if (!key || key === '__default__') return true;
    if (key === color) return true;
    if (key === intKey) return true;
    if (key === '__interior__') return true;
    return false;
  });
  if (!filtered.length) return [];
  const hasCover = filtered.some((img) => img.isCover);
  if (hasCover) return filtered;
  const preferred =
    filtered.find((img) => (img.colorName?.trim() || '') === color) ?? filtered[0]!;
  return filtered.map((img) => ({
    ...img,
    isCover: img.url === preferred.url,
  }));
}

const listInclude = {
  make: true,
  model: true,
  branch: true,
  images: { orderBy: [{ isCover: 'desc' as const }, { sortOrder: 'asc' as const }], take: 1 },
} satisfies Prisma.CarInclude;

const carDetailInclude = {
  make: true,
  model: true,
  trim: true,
  branch: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
  videos: true,
  insurancePrices: {
    where: { isActive: true },
    include: { company: true },
    orderBy: { company: { sortOrder: 'asc' as const } },
  },
  inspectionPrices: {
    where: { isActive: true },
    include: { provider: true },
    orderBy: { provider: { sortOrder: 'asc' as const } },
  },
  warrantyPrices: {
    where: { isActive: true },
    include: { company: true },
    orderBy: { company: { sortOrder: 'asc' as const } },
  },
} satisfies Prisma.CarInclude;

/** السيارة الجديدة لا تُنشر بدون سعر نقدي حقيقي (الممشى إلزامي في الـ DTO) */
function assertPublishable(cashPrice: number | undefined) {
  if (!(Number(cashPrice) > 0)) {
    throw new BadRequestException('لا يمكن نشر سيارة جديدة بدون سعر نقدي أكبر من صفر');
  }
}

const EXTRA_KEYS = [
  'carseerReportUrl',
  'carseerOwners',
  'carseerAccidents',
  'transferFee',
  'licenseFee',
  'licensedUntil',
  'origin',
  'engineCc',
  'cylinders',
  'horsepower',
  'batteryKwh',
  'rangeKm',
  'features',
  'importantDetails',
  'priceIncludesTax',
  'priceIncludesTransfer',
  'insuranceType',
] as const;
const DECIMAL_EXTRAS = new Set(['transferFee', 'licenseFee', 'batteryKwh']);

/** حقول الـ DTO الإضافية المرسلة فقط (null يمسح) — للإنشاء والتعديل */
function pickExtras(dto: Partial<Record<(typeof EXTRA_KEYS)[number], unknown>>) {
  const data: Record<string, unknown> = {};
  for (const key of EXTRA_KEYS) {
    const value = dto[key];
    if (value === undefined) continue;
    data[key] = typeof value === 'string' ? value.trim() || null : value;
  }
  if (Array.isArray(data.features)) {
    data.features = (data.features as string[]).map((f) => f.trim()).filter(Boolean);
  }
  return data as Pick<Prisma.CarUncheckedCreateInput, (typeof EXTRA_KEYS)[number]>;
}

/** الحقول الإضافية بصيغة الـ API (Decimal → number) */
function serializeExtras(car: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const key of EXTRA_KEYS) {
    const value = car[key];
    out[key] =
      value == null ? (key === 'features' || key === 'importantDetails' ? [] : null)
      : DECIMAL_EXTRAS.has(key) ? Number(value)
      : value;
  }
  return out;
}

@Injectable()
export class CarsService {
  private readonly logger = new Logger(CarsService.name);

  constructor(
    private prisma: PrismaService,
    private searchService: SearchService,
    private siteFeatures: SiteFeaturesService,
    private translate: TranslateService,
    private plates: PlatesService,
  ) {}

  /** الباقة تظهر فقط لسيارة متاحة بسعر > 0 ورقم متاح بسعر > 0 — غير ذلك تُصفَّر */
  private async withValidBundles<
    T extends {
      status: CarStatus | string;
      cashPrice: number;
      bundleActive?: boolean;
      bundlePlateId?: string | null;
    },
  >(tenantId: string, items: T[]): Promise<T[]> {
    if (!items.some((i) => i.bundleActive)) return items;
    const sellable = await this.plates.sellablePlateIds(tenantId);
    return items.map((item) =>
      !item.bundleActive ||
      (item.status === 'available' &&
        item.cashPrice > 0 &&
        item.bundlePlateId != null &&
        sellable.has(item.bundlePlateId))
        ? item
        : {
            ...item,
            bundleActive: false,
            bundlePlateId: null,
            bundlePlateNumber: null,
            bundlePlatePrice: null,
            bundlePrice: null,
          },
    );
  }

  /** يترجم نصوص العرض للإنجليزية ويخزّنها؛ ما لم يُترجم يبقى فارغاً ليستخدم الموقع القاموس المحلي */
  async refreshEnglishCopy(id: string) {
    const car = await this.prisma.car.findUnique({
      where: { id },
      select: { headline: true, summary: true, highlights: true, publicNotes: true },
    });
    if (!car) return;
    const en = await this.translate.arToEnMap({
      headline: car.headline,
      summary: car.summary,
      publicNotes: car.publicNotes,
      ...Object.fromEntries(car.highlights.map((h, i) => [`h${i}`, h])),
    });
    const english = (v?: string) => (v && !/[\u0600-\u06FF]/.test(v) ? v : null);
    await this.prisma.car.update({
      where: { id },
      data: {
        headlineEn: english(en.headline),
        summaryEn: english(en.summary),
        publicNotesEn: english(en.publicNotes),
        highlightsEn: car.highlights.map((_, i) => english(en[`h${i}`]) ?? ''),
      },
    });
  }

  private queueEnglishCopy(ids: string[]) {
    void Promise.all(ids.map((id) => this.refreshEnglishCopy(id))).catch((err) =>
      this.logger.warn(`English copy failed: ${err instanceof Error ? err.message : err}`),
    );
  }

  private async syncInsurancePrices(
    tx: Prisma.TransactionClient,
    carId: string,
    customsStatus: CustomsStatus,
    prices?: Array<{
      companyId: string;
      price?: number;
      thirdPartyPrice?: number;
      comprehensivePrice?: number;
    }>,
  ) {
    if (customsStatus === 'cleared') {
      await tx.carInsurancePrice.deleteMany({ where: { carId } });
      return;
    }
    if (prices === undefined) return;

    await tx.carInsurancePrice.deleteMany({ where: { carId } });
    const rows = prices
      .map((p) => {
        const thirdPartyPrice = Number(p.thirdPartyPrice ?? p.price ?? 0) || 0;
        const comprehensivePrice = Number(p.comprehensivePrice ?? 0) || 0;
        return {
          carId,
          companyId: p.companyId,
          price: thirdPartyPrice,
          thirdPartyPrice: thirdPartyPrice > 0 ? thirdPartyPrice : null,
          comprehensivePrice: comprehensivePrice > 0 ? comprehensivePrice : null,
          isActive: true,
        };
      })
      .filter((p) => (p.thirdPartyPrice ?? 0) > 0 || (p.comprehensivePrice ?? 0) > 0);
    if (rows.length) {
      await tx.carInsurancePrice.createMany({ data: rows });
    }
  }

  private async syncInspectionPrices(
    tx: Prisma.TransactionClient,
    carId: string,
    prices?: Array<{ providerId: string; price: number }>,
  ) {
    if (prices === undefined) return;

    await tx.carInspectionPrice.deleteMany({ where: { carId } });
    const rows = prices
      .filter((p) => Number(p.price) > 0)
      .map((p) => ({
        carId,
        providerId: p.providerId,
        price: p.price,
        isActive: true,
      }));
    if (rows.length) {
      await tx.carInspectionPrice.createMany({ data: rows });
    }
  }

  private async syncWarrantyPrices(
    tx: Prisma.TransactionClient,
    carId: string,
    customsStatus: CustomsStatus,
    prices?: Array<{ companyId: string; price: number }>,
    tenantId?: string,
  ) {
    if (customsStatus === 'cleared') {
      await tx.carWarrantyPrice.deleteMany({ where: { carId } });
      return;
    }
    if (prices === undefined) {
      if (tenantId) await this.fillDefaultWarrantyPrices(tx, carId, tenantId);
      return;
    }

    await tx.carWarrantyPrice.deleteMany({ where: { carId } });
    const rows = prices
      .filter((p) => Number(p.price) > 0)
      .map((p) => ({
        carId,
        companyId: p.companyId,
        price: p.price,
        isActive: true,
      }));
    if (rows.length) {
      await tx.carWarrantyPrice.createMany({ data: rows });
      return;
    }
    /** لو الحفظ بلا أسعار — عبّئ الشركات النشطة بسعر افتراضي حتى تظهر في العرض */
    if (tenantId) await this.fillDefaultWarrantyPrices(tx, carId, tenantId);
  }

  /** سعر كفالة افتراضي عند غياب سعر خاص بالسيارة (قابل للتعديل من الأدمن) */
  private static readonly DEFAULT_WARRANTY_PRICE = 250;

  private async fillDefaultWarrantyPrices(
    db: Prisma.TransactionClient | PrismaService,
    carId: string,
    tenantId: string,
  ) {
    const existing = await db.carWarrantyPrice.count({
      where: { carId, isActive: true },
    });
    if (existing > 0) return;

    const companies = await db.warrantyCompany.findMany({
      where: { tenantId, isActive: true },
      select: { id: true },
    });
    if (!companies.length) return;

    await db.carWarrantyPrice.createMany({
      data: companies.map((c) => ({
        carId,
        companyId: c.id,
        price: CarsService.DEFAULT_WARRANTY_PRICE,
        isActive: true,
      })),
      skipDuplicates: true,
    });
  }

  async findAll(filters: CarFiltersDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    // الموقع العام: إخفاء قسم السيارات ككل (الأدمن يتخطى عبر forAdmin أو status=admin)
    if (filters.status !== 'admin' && !filters.forAdmin) {
      const catalog = await this.siteFeatures.getCatalogVisibility(tenant.id);
      if (!catalog.cars) {
        return {
          data: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }
    }

    const where: Prisma.CarWhereInput = {
      tenantId: tenant.id,
      deletedAt: null,
    };
    if (filters.status === 'admin') {
      // قائمة الأدمن: كل الحالات بما فيها المخفية والمسودات
    } else if (filters.status && filters.status !== 'all') {
      where.status = filters.status as CarStatus;
    } else if (!filters.status) {
      where.status = 'available';
    } else {
      // status=all على الموقع العام: متاحة + محجوزة + مباعة (بدون مخفية/مسودات)
      where.status = { in: ['available', 'reserved', 'sold'] };
    }

    if (filters.make) {
      where.make = { name: { equals: filters.make, mode: 'insensitive' } };
    }
    if (filters.model) {
      where.model = { name: { equals: filters.model, mode: 'insensitive' } };
    }
    if (filters.yearMin || filters.yearMax) {
      where.year = {
        ...(filters.yearMin && { gte: filters.yearMin }),
        ...(filters.yearMax && { lte: filters.yearMax }),
      };
    }
    if (filters.priceMin || filters.priceMax) {
      where.cashPrice = {
        ...(filters.priceMin && { gte: filters.priceMin }),
        ...(filters.priceMax && { lte: filters.priceMax }),
      };
    }
    if (filters.fuel) where.fuelType = filters.fuel;
    if (filters.transmission) where.transmission = filters.transmission;
    if (filters.bodyType) where.bodyType = filters.bodyType;
    if (filters.origin) where.origin = filters.origin;
    if (filters.customs) where.customsStatus = filters.customs;
    if (filters.insurance) where.insuranceType = filters.insurance;
    const and: Prisma.CarWhereInput[] = [];
    if (filters.licensed) {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      and.push(
        filters.licensed === 'yes'
          ? { licensedUntil: { gte: month } }
          : { OR: [{ licensedUntil: null }, { licensedUntil: { lt: month } }] },
      );
    }
    // التمويل البنكي متاح لكل سيارة بسعر نقدي حقيقي
    // (إلا الإعلان المجاني: التواصل فيه مع المعرض مباشرة)
    if (filters.payment === 'finance') {
      and.push({
        cashPrice: { gt: 0 },
        OR: [{ showroomService: null }, { showroomService: { not: 'free' } }],
      });
    }
    if (and.length) where.AND = and;
    if (filters.mileageMin != null || filters.mileageMax != null) {
      where.mileage = {
        ...(filters.mileageMin != null && { gte: filters.mileageMin }),
        ...(filters.mileageMax != null && { lte: filters.mileageMax }),
      };
    }
    if (filters.bundlePlateId) {
      where.bundlePlateId = filters.bundlePlateId;
      where.bundleActive = true;
    }
    if (filters.bundleActive === true) {
      where.bundleActive = true;
      where.bundlePlateId = { not: null };
    }
    if (filters.search) {
      where.OR = [
        { internalCode: { contains: filters.search, mode: 'insensitive' } },
        { vin: { contains: filters.search, mode: 'insensitive' } },
        { make: { name: { contains: filters.search, mode: 'insensitive' } } },
        { model: { name: { contains: filters.search, mode: 'insensitive' } } },
      ];
    }

    if (filters.search && this.searchService.enabled()) {
      const hits = await this.searchService.search(filters.search, {
        status: (where.status as string) ?? 'available',
        tenantId: tenant.id,
      }, limit);
      if (hits?.length) {
        const ids = hits.map((h) => (h as { id: string }).id);
        const cars = await this.prisma.car.findMany({
          where: { id: { in: ids }, deletedAt: null },
          include: {
            make: true,
            model: true,
            branch: true,
            images: { where: { isCover: true }, take: 1 },
          },
        });
        const ordered = ids.map((id) => cars.find((c) => c.id === id)).filter(Boolean) as typeof cars;
        return {
          data: await this.withValidBundles(
            tenant.id,
            ordered.map((car) => this.toListItem(car)),
          ),
          meta: { page, limit, total: ordered.length, totalPages: 1 },
        };
      }
    }

    // الترتيب: غير المباعة بسعر ← غير المباعة بلا سعر ← المباعة؛ وداخل كل شريحة الأحدث نشراً
    const segments = (
      [
        { status: { not: 'sold' }, cashPrice: { gt: 0 } },
        { status: { not: 'sold' }, cashPrice: { lte: 0 } },
        { status: 'sold' },
      ] satisfies Prisma.CarWhereInput[]
    ).map((seg): Prisma.CarWhereInput => ({ AND: [where, seg] }));
    const counts = await Promise.all(segments.map((w) => this.prisma.car.count({ where: w })));
    const total = counts.reduce((a, b) => a + b, 0);
    const cars: Prisma.CarGetPayload<{ include: typeof listInclude }>[] = [];
    let offset = skip;
    for (let i = 0; i < segments.length && cars.length < limit; i++) {
      if (offset >= counts[i]!) {
        offset -= counts[i]!;
        continue;
      }
      cars.push(
        ...(await this.prisma.car.findMany({
          where: segments[i],
          skip: offset,
          take: limit - cars.length,
          orderBy: [
            { status: 'asc' },
            { publishedAt: { sort: 'desc', nulls: 'last' } },
            { createdAt: 'desc' },
          ],
          include: listInclude,
        })),
      );
      offset = 0;
    }

    const items = await this.withValidBundles(
      tenant.id,
      cars.map((car) => this.toListItem(car)),
    );
    return {
      data: filters.bundleActive === true ? items.filter((i) => i.bundleActive) : items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, opts?: { forAdmin?: boolean }) {
    let car = await this.prisma.car.findFirst({
      where: { id, deletedAt: null },
      include: carDetailInclude,
    });
    if (!car) throw new NotFoundException('Car not found');

    // على الموقع العام: إخفاء القسم ككل أو السيارة المخفية/المسودة
    if (!opts?.forAdmin) {
      const catalog = await this.siteFeatures.getCatalogVisibility(car.tenantId);
      if (!catalog.cars) {
        throw new NotFoundException('Car not found');
      }
      if (car.status === 'hidden' || car.status === 'pending') {
        throw new NotFoundException('Car not found');
      }
    }

    if (car.customsStatus === 'free' && !(car.warrantyPrices?.length > 0)) {
      await this.fillDefaultWarrantyPrices(this.prisma, car.id, car.tenantId);
      const reloaded = await this.prisma.car.findFirst({
        where: { id, deletedAt: null },
        include: carDetailInclude,
      });
      if (reloaded) car = reloaded;
    }

    const siblings =
      car.variantGroupId
        ? await this.prisma.car.findMany({
            where: {
              tenantId: car.tenantId,
              variantGroupId: car.variantGroupId,
              deletedAt: null,
            },
            include: {
              images: { orderBy: { sortOrder: 'asc' as const } },
            },
            orderBy: { createdAt: 'asc' },
          })
        : [];

    const detail = this.toDetail(car, siblings, opts);
    if (opts?.forAdmin) return detail;
    const [publicDetail] = await this.withValidBundles(car.tenantId, [detail]);
    return { ...publicDetail, internalNotes: null };
  }

  async subscribePriceAlert(carId: string, phone: string, name?: string) {
    const car = await this.prisma.car.findFirst({
      where: { id: carId, deletedAt: null, status: { in: ['available', 'reserved'] } },
      select: {
        id: true,
        tenantId: true,
        cashPrice: true,
        year: true,
        make: { select: { name: true } },
        model: { select: { name: true } },
      },
    });
    if (!car) throw new NotFoundException('Car not found');
    const existing = await this.prisma.carPriceAlert.findUnique({
      where: { carId_phone: { carId, phone } },
      select: { id: true },
    });
    await this.prisma.carPriceAlert.upsert({
      where: { carId_phone: { carId, phone } },
      create: {
        tenantId: car.tenantId,
        carId,
        phone,
        name: name?.trim() || null,
        priceAtSubscribe: car.cashPrice,
      },
      update: { name: name?.trim() || undefined, priceAtSubscribe: car.cashPrice, notifiedAt: null },
    });
    if (!existing) {
      const customer = await this.prisma.customer.create({
        data: { tenantId: car.tenantId, fullName: name?.trim() || phone, phone, source: 'website', status: 'lead' },
      });
      const note = `تنبيه نزول السعر: ${car.make.name} ${car.model.name} ${car.year} (السعر الحالي ${Number(car.cashPrice)})`;
      const lead = await this.prisma.lead.create({
        data: {
          tenantId: car.tenantId,
          customerId: customer.id,
          carId,
          source: 'website',
          requestType: 'price_alert',
          interestLevel: 'warm',
          interestNote: note,
          stage: 'new',
        },
      });
      await notifyNewLead(this.prisma, lead, [customer.fullName, phone, note]);
    }
    return { ok: true };
  }

  /** إشعار داخلي بأرقام المشتركين الذين ينتظرون نزول السعر — الإدارة تبلغهم يدوياً */
  private async notifyPriceDrop(
    car: {
      id: string;
      tenantId: string;
      year: number;
      cashPrice: Prisma.Decimal;
      make: { name: string };
      model: { name: string };
    },
    oldPrice: number,
  ) {
    const newPrice = car.cashPrice;
    const alerts = await this.prisma.carPriceAlert.findMany({
      where: { carId: car.id, priceAtSubscribe: { gt: newPrice } },
      orderBy: { createdAt: 'asc' },
    });
    if (!alerts.length) return;
    const title = `${car.make.name} ${car.model.name} ${car.year}`;
    const people = alerts.map((a) => (a.name ? `${a.name} ${a.phone}` : a.phone)).join('، ');
    await this.prisma.$transaction([
      this.prisma.notification.create({
        data: {
          tenantId: car.tenantId,
          channel: 'inapp',
          templateKey: 'price_drop',
          eventType: 'price_drop',
          status: 'sent',
          sentAt: new Date(),
          payload: {
            carId: car.id,
            message: `نزل سعر ${title} من ${oldPrice} إلى ${Number(newPrice)} — أبلغ ${alerts.length}: ${people}`,
          },
        },
      }),
      this.prisma.carPriceAlert.updateMany({
        where: { id: { in: alerts.map((a) => a.id) } },
        data: { notifiedAt: new Date(), priceAtSubscribe: newPrice },
      }),
    ]);
  }

  private async resolveTrimId(modelId: string, trimId?: string, trimName?: string) {
    if (trimId) return trimId;
    const name = trimName?.trim();
    if (!name) return null;
    const trim = await this.prisma.trim.upsert({
      where: { modelId_name: { modelId, name } },
      update: {},
      create: { modelId, name },
    });
    return trim.id;
  }

  async create(dto: CreateCarDto, tenantSlug = 'qazan-amman') {
    if (dto.publish) assertPublishable(dto.cashPrice);
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const showroomService = resolveShowroomService(
      await this.prisma.branch.findFirst({ where: { id: dto.branchId, deletedAt: null } }),
      dto.showroomService,
    );
    const trimId = await this.resolveTrimId(dto.modelId, dto.trimId, dto.trimName);
    const customsStatus = dto.customsStatus ?? 'cleared';
    const interiorMap = dto.interiorByExterior ?? {};
    const colors = (
      dto.availableColors?.length
        ? dto.availableColors
        : [dto.colorExterior].filter((c): c is string => Boolean(c?.trim()))
    ).map((c) => c.trim());
    const uniqueColors = [...new Set(colors.filter(Boolean))];
    const split =
      dto.splitByColor !== false && uniqueColors.length > 1;
    const variantColors = split
      ? uniqueColors
      : uniqueColors.length
        ? [uniqueColors[0]!]
        : [dto.colorExterior?.trim() || 'عام'];
    const variantGroupId = split ? randomUUID() : null;
    const allColors = uniqueColors.length ? uniqueColors : variantColors;

    const prefix = tenant.country === 'JO' ? 'JO-AMM' : tenant.country;
    let seq = await this.prisma.car.count({ where: { tenantId: tenant.id } });

    const createdCars = await this.prisma.$transaction(async (tx) => {
      const rows = [];
      for (let i = 0; i < variantColors.length; i++) {
        const color = variantColors[i]!;
        seq += 1;
        const internalCode = `${prefix}-${String(seq).padStart(6, '0')}`;
        const colorImages = uniqueImages(
          split ? imagesForExteriorColor(dto.images, color) : dto.images ?? [],
        );
        const created = await tx.car.create({
          data: {
            tenantId: tenant.id,
            branchId: dto.branchId,
            showroomService,
            internalCode,
            makeId: dto.makeId,
            modelId: dto.modelId,
            trimId: trimId ?? undefined,
            year: dto.year,
            vin: i === 0 ? dto.vin : undefined,
            plateNumber: i === 0 ? dto.plateNumber : undefined,
            colorExterior: color === 'عام' ? dto.colorExterior : color,
            colorInterior: interiorMap[color] || dto.colorInterior || undefined,
            availableColors: allColors.filter((c) => c !== 'عام'),
            interiorByExterior: interiorMap,
            variantGroupId: variantGroupId ?? undefined,
            fuelType: dto.fuelType,
            transmission: dto.transmission,
            engine: dto.engine,
            wheelSize: dto.wheelSize,
            mileage: dto.mileage,
            zeroKm: dto.zeroKm ?? false,
            bodyType: dto.bodyType ?? 'sedan',
            status: dto.publish ? 'available' : 'pending',
            cashPrice: dto.cashPrice,
            purchasePrice: dto.purchasePrice,
            monthlyInstallment: dto.monthlyInstallment,
            downPayment: dto.downPayment,
            financingMonths: dto.financingMonths,
            warranty: dto.warranty,
            currency: tenant.currency,
            badge: dto.badge,
            headline: dto.headline,
            summary: dto.summary,
            highlights: dto.highlights ?? [],
            specs: dto.specs ?? [],
            seats: dto.seats,
            videoUrl: dto.videoUrl,
            publicNotes: dto.publicNotes,
            internalNotes: dto.internalNotes,
            isWholesale: dto.isWholesale ?? false,
            bundleActive: Boolean(
              dto.bundleActive && dto.bundlePlateId && dto.bundlePrice != null,
            ),
            bundlePlateId: i === 0 ? dto.bundlePlateId : null,
            bundlePlateNumber: i === 0 ? dto.bundlePlateNumber : null,
            bundlePlatePrice: i === 0 ? dto.bundlePlatePrice : null,
            bundlePrice: i === 0 ? dto.bundlePrice : null,
            customsStatus,
            ...pickExtras(dto),
            publishedAt: dto.publish ? new Date() : undefined,
            images: colorImages.length
              ? {
                  create: colorImages.map((img, idx) => ({
                    url: img.url,
                    sortOrder: img.sortOrder ?? idx,
                    isCover: img.isCover ?? idx === 0,
                    colorName: img.colorName?.trim() || null,
                  })),
                }
              : undefined,
          },
        });

        await this.syncInsurancePrices(tx, created.id, customsStatus, dto.insurancePrices);
        await this.syncInspectionPrices(tx, created.id, dto.inspectionPrices);
        await this.syncWarrantyPrices(
          tx,
          created.id,
          customsStatus,
          dto.warrantyPrices,
          tenant.id,
        );

        rows.push(
          await tx.car.findFirstOrThrow({
            where: { id: created.id },
            include: carDetailInclude,
          }),
        );
      }
      return rows;
    });

    if (dto.publish) {
      for (const row of createdCars) {
        await this.syncSearch(row, tenant.id);
      }
    }

    this.queueEnglishCopy(createdCars.map((c) => c.id));

    const primary = createdCars[0]!;
    const siblings = createdCars.length > 1 ? createdCars : [];
    const detail = this.toDetail(primary, siblings);
    return {
      ...detail,
      variantCount: createdCars.length,
      variantIds: createdCars.map((c) => c.id),
    };
  }

  async update(id: string, dto: UpdateCarDto) {
    const existing = await this.prisma.car.findFirst({
      where: { id, deletedAt: null },
      include: { make: true, model: true },
    });
    if (!existing) throw new NotFoundException('Car not found');

    const publish = dto.publish;
    const nextStatus =
      publish === true
        ? ('available' as const)
        : publish === false && existing.status === 'available'
          ? ('pending' as const)
          : undefined;
    if (nextStatus === 'available' && !existing.publishedAt) {
      assertPublishable(dto.cashPrice ?? Number(existing.cashPrice));
    }

    const modelId = dto.modelId ?? existing.modelId;
    const trimId =
      dto.trimName !== undefined || dto.trimId !== undefined
        ? await this.resolveTrimId(modelId, dto.trimId, dto.trimName)
        : undefined;

    const showroomService =
      dto.branchId || dto.showroomService !== undefined
        ? resolveShowroomService(
            await this.prisma.branch.findFirst({
              where: { id: dto.branchId ?? existing.branchId, deletedAt: null },
            }),
            dto.showroomService !== undefined ? dto.showroomService : existing.showroomService,
          )
        : undefined;

    const nextCustoms =
      dto.customsStatus !== undefined ? dto.customsStatus : existing.customsStatus;

    await this.prisma.$transaction(async (tx) => {
      await tx.car.update({
        where: { id },
        data: {
          ...(dto.branchId && { branchId: dto.branchId }),
          ...(showroomService !== undefined && { showroomService }),
          ...(dto.makeId && { makeId: dto.makeId }),
          ...(dto.modelId && { modelId: dto.modelId }),
          ...(trimId !== undefined && { trimId }),
          ...(dto.year !== undefined && { year: dto.year }),
          ...(dto.vin !== undefined && { vin: dto.vin }),
          ...(dto.plateNumber !== undefined && { plateNumber: dto.plateNumber }),
          ...(dto.colorExterior !== undefined && { colorExterior: dto.colorExterior }),
          ...(dto.colorInterior !== undefined && { colorInterior: dto.colorInterior }),
          ...(dto.availableColors !== undefined && {
            availableColors: dto.availableColors,
            ...(!dto.colorExterior && dto.availableColors[0]
              ? { colorExterior: dto.availableColors[0] }
              : {}),
          }),
          ...(dto.interiorByExterior !== undefined && {
            interiorByExterior: dto.interiorByExterior,
          }),
          ...(dto.fuelType && { fuelType: dto.fuelType }),
          ...(dto.transmission && { transmission: dto.transmission }),
          ...(dto.engine !== undefined && { engine: dto.engine }),
          ...(dto.wheelSize !== undefined && { wheelSize: dto.wheelSize }),
          ...(dto.mileage !== undefined && { mileage: dto.mileage }),
          ...(dto.zeroKm !== undefined && { zeroKm: dto.zeroKm }),
          ...(dto.bodyType && { bodyType: dto.bodyType }),
          ...(dto.cashPrice !== undefined && { cashPrice: dto.cashPrice }),
          ...(dto.purchasePrice !== undefined && { purchasePrice: dto.purchasePrice }),
          ...(dto.monthlyInstallment !== undefined && { monthlyInstallment: dto.monthlyInstallment }),
          ...(dto.downPayment !== undefined && { downPayment: dto.downPayment }),
          ...(dto.financingMonths !== undefined && { financingMonths: dto.financingMonths }),
          ...(dto.warranty !== undefined && { warranty: dto.warranty }),
          ...(dto.badge !== undefined && { badge: dto.badge }),
          ...(dto.headline !== undefined && { headline: dto.headline }),
          ...(dto.summary !== undefined && { summary: dto.summary }),
          ...(dto.highlights !== undefined && { highlights: dto.highlights }),
          ...(dto.specs !== undefined && { specs: dto.specs }),
          ...(dto.seats !== undefined && { seats: dto.seats }),
          ...(dto.videoUrl !== undefined && { videoUrl: dto.videoUrl }),
          ...(dto.publicNotes !== undefined && { publicNotes: dto.publicNotes }),
          ...(dto.internalNotes !== undefined && { internalNotes: dto.internalNotes }),
          ...(dto.isWholesale !== undefined && { isWholesale: dto.isWholesale }),
          ...(dto.bundleActive !== undefined && { bundleActive: dto.bundleActive }),
          ...(dto.bundlePlateId !== undefined && { bundlePlateId: dto.bundlePlateId }),
          ...(dto.bundlePlateNumber !== undefined && { bundlePlateNumber: dto.bundlePlateNumber }),
          ...(dto.bundlePlatePrice !== undefined && { bundlePlatePrice: dto.bundlePlatePrice }),
          ...(dto.bundlePrice !== undefined && { bundlePrice: dto.bundlePrice }),
          ...(dto.customsStatus !== undefined && { customsStatus: dto.customsStatus }),
          ...pickExtras(dto),
          ...(nextStatus && {
            status: nextStatus,
            publishedAt:
              nextStatus === 'available' ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
          }),
        },
      });

      if (dto.images?.length) {
        await tx.carImage.deleteMany({ where: { carId: id } });
        await tx.carImage.createMany({
          data: uniqueImages(dto.images).map((img, i) => ({
            carId: id,
            url: img.url,
            sortOrder: img.sortOrder ?? i,
            isCover: img.isCover ?? i === 0,
            colorName: img.colorName?.trim() || null,
          })),
        });
      }

      if (dto.customsStatus !== undefined || dto.insurancePrices !== undefined) {
        await this.syncInsurancePrices(tx, id, nextCustoms, dto.insurancePrices);
      }
      if (dto.inspectionPrices !== undefined) {
        await this.syncInspectionPrices(tx, id, dto.inspectionPrices);
      }
      if (dto.customsStatus !== undefined || dto.warrantyPrices !== undefined) {
        await this.syncWarrantyPrices(
          tx,
          id,
          nextCustoms,
          dto.warrantyPrices,
          existing.tenantId,
        );
      }
    });

    const car = await this.prisma.car.findFirst({
      where: { id },
      include: carDetailInclude,
    });
    if (!car) throw new NotFoundException('Car not found');

    if (car.status === 'available') {
      await this.syncSearch(car, car.tenantId);
    }

    const newPrice = Number(car.cashPrice);
    if (newPrice > 0 && newPrice < Number(existing.cashPrice)) {
      await this.notifyPriceDrop(car, Number(existing.cashPrice)).catch((err) =>
        this.logger.warn(`تنبيه نزول السعر فشل: ${(err as Error).message}`),
      );
    }

    if (
      dto.headline !== undefined ||
      dto.summary !== undefined ||
      dto.highlights !== undefined ||
      dto.publicNotes !== undefined
    ) {
      this.queueEnglishCopy([id]);
    }

    return this.toDetail(car);
  }

  async updateStatus(id: string, status: CarStatus) {
    const existing = await this.prisma.car.findFirst({
      where: { id, deletedAt: null },
      select: { cashPrice: true, publishedAt: true },
    });
    if (!existing) throw new NotFoundException('Car not found');
    if (status === 'available' && !existing.publishedAt) {
      assertPublishable(Number(existing.cashPrice));
    }
    const car = await this.prisma.car.update({
      where: { id },
      data: {
        status,
        // تاريخ أول نشر فقط — لا يتجدّد عند التعديل أو إرجاعها متاحة
        publishedAt: status === 'available' && !existing.publishedAt ? new Date() : undefined,
      },
      include: { make: true, model: true, images: true },
    });
    if (status === 'available') {
      await this.syncSearch(car, car.tenantId);
    } else {
      await this.searchService.removeCar(id);
    }
    return this.toDetail(car);
  }

  async remove(id: string) {
    const existing = await this.prisma.car.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Car not found');

    await this.prisma.car.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'hidden',
        publishedAt: null,
      },
    });
    await this.searchService.removeCar(id);
    return { ok: true, id };
  }

  async replaceImages(
    id: string,
    images: Array<{
      url: string;
      isCover?: boolean;
      sortOrder?: number;
      colorName?: string | null;
    }>,
  ) {
    const existing = await this.prisma.car.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Car not found');
    if (!images.length) throw new NotFoundException('No images provided');

    await this.prisma.$transaction(async (tx) => {
      // حفظان في اللحظة نفسها يحذفان معاً ثم يضيفان معاً فتتكرر الصور — اجعلهما بالتتابع
      await tx.$queryRaw`SELECT id FROM cars WHERE id = ${id}::uuid FOR UPDATE`;
      await tx.carImage.deleteMany({ where: { carId: id } });
      await tx.carImage.createMany({
        data: uniqueImages(images).map((img, i) => ({
          carId: id,
          url: img.url,
          sortOrder: img.sortOrder ?? i,
          isCover: img.isCover ?? i === 0,
          colorName: img.colorName?.trim() || null,
        })),
      });
    });

    return this.findOne(id);
  }

  async search(query: string, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    const catalog = await this.siteFeatures.getCatalogVisibility(tenant.id);
    if (!catalog.cars) return [];
    if (this.searchService.enabled()) {
      const hits = await this.searchService.search(query, { status: 'available', tenantId: tenant.id });
      if (hits?.length) return hits;
    }
    const result = await this.findAll({ search: query, page: 1, limit: 20 });
    return result.data;
  }

  private async syncSearch(
    car: {
      id: string;
      tenantId: string;
      year: number;
      status: CarStatus;
      internalCode: string;
      vin: string | null;
      isWholesale: boolean;
      make: { name: string };
      model: { name: string };
    },
    tenantId: string,
  ) {
    await this.searchService.indexCar({
      id: car.id,
      tenantId,
      title: `${car.make.name} ${car.model.name} ${car.year}`,
      make: car.make.name,
      model: car.model.name,
      year: car.year,
      internalCode: car.internalCode,
      vin: car.vin,
      status: car.status,
      isWholesale: car.isWholesale,
    });
  }

  async getMakes() {
    return this.prisma.make.findMany({
      include: { models: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  async createMake(dto: { name: string; logo?: string }) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('اسم الماركة مطلوب');
    const exists = await this.prisma.make.findUnique({ where: { name } });
    if (exists) throw new BadRequestException('الماركة موجودة مسبقاً');
    return this.prisma.make.create({
      data: { name, logo: dto.logo?.trim() || null },
      include: { models: true },
    });
  }

  async updateMake(id: string, dto: { name?: string; logo?: string | null }) {
    const make = await this.prisma.make.findUnique({ where: { id } });
    if (!make) throw new NotFoundException('الماركة غير موجودة');
    const name = dto.name?.trim();
    if (name && name !== make.name) {
      const clash = await this.prisma.make.findUnique({ where: { name } });
      if (clash) throw new BadRequestException('اسم الماركة مستخدم');
    }
    return this.prisma.make.update({
      where: { id },
      data: {
        ...(name ? { name } : {}),
        ...(dto.logo !== undefined && { logo: dto.logo?.trim() || null }),
      },
      include: { models: { orderBy: { name: 'asc' } } },
    });
  }

  async deleteMake(id: string) {
    const make = await this.prisma.make.findUnique({
      where: { id },
      include: { _count: { select: { cars: true, models: true } } },
    });
    if (!make) throw new NotFoundException('الماركة غير موجودة');
    if (make._count.cars > 0) {
      throw new BadRequestException('لا يمكن حذف ماركة مرتبطة بسيارات');
    }
    await this.prisma.model.deleteMany({ where: { makeId: id } });
    await this.prisma.make.delete({ where: { id } });
    return { ok: true };
  }

  private toListItem(car: {
    id: string;
    internalCode: string;
    year: number;
    mileage: number;
    zeroKm?: boolean;
    cashPrice: Prisma.Decimal;
    currency: string;
    monthlyInstallment: Prisma.Decimal | null;
    status: CarStatus;
    fuelType: string;
    transmission: string;
    bundleActive?: boolean;
    bundlePlateId?: string | null;
    bundlePlateNumber?: string | null;
    bundlePlatePrice?: Prisma.Decimal | null;
    bundlePrice?: Prisma.Decimal | null;
    badge?: string | null;
    publishedAt?: Date | null;
    createdAt?: Date;
    showroomService?: string | null;
    make: { name: string };
    model: { name: string };
    branch?: {
      id: string;
      name: string;
      isActive?: boolean;
      phone?: string | null;
      address: string | null;
      mapUrl?: string | null;
      lat?: Prisma.Decimal | null;
      lng?: Prisma.Decimal | null;
    } | null;
    images: Array<{ url: string }>;
  }) {
    const mapUrl =
      car.branch?.mapUrl ||
      (car.branch?.lat != null && car.branch?.lng != null
        ? `https://www.google.com/maps?q=${car.branch.lat},${car.branch.lng}`
        : null);
    const showroomService = publicShowroomService(car.showroomService, car.branch);
    // باقة الرقم تُحجز بعربون لدى قازان، فلا تُعرض على سيارات المعارض الشريكة
    const bundleActive = Boolean(
      car.bundleActive && car.bundlePlateId && car.bundlePrice != null && !showroomService,
    );
    return {
      id: car.id,
      internalCode: car.internalCode,
      title: `${car.make.name} ${car.model.name} ${car.year}`,
      make: car.make.name,
      model: car.model.name,
      year: car.year,
      mileage: car.mileage,
      zeroKm: Boolean(car.zeroKm),
      cashPrice: Number(car.cashPrice),
      currency: car.currency,
      monthlyInstallment: car.monthlyInstallment ? Number(car.monthlyInstallment) : null,
      cover: car.images[0]?.url ?? null,
      status: car.status,
      badge: car.badge ?? null,
      listedAt: car.publishedAt ?? car.createdAt ?? null,
      hasCarseer: Boolean((car as { carseerReportUrl?: string | null }).carseerReportUrl),
      fuelType: car.fuelType,
      transmission: car.transmission,
      bundleActive,
      bundlePlateId: bundleActive ? car.bundlePlateId : null,
      bundlePlateNumber: bundleActive ? car.bundlePlateNumber : null,
      bundlePlatePrice:
        bundleActive && car.bundlePlatePrice != null ? Number(car.bundlePlatePrice) : null,
      bundlePrice: bundleActive && car.bundlePrice != null ? Number(car.bundlePrice) : null,
      customsStatus: (car as { customsStatus?: string }).customsStatus ?? 'cleared',
      branch:
        car.branch && car.branch.isActive !== false
          ? {
              id: car.branch.id,
              name: car.branch.name,
              address: car.branch.address,
              mapUrl,
              ...(showroomService === 'free' && { phone: car.branch.phone }),
            }
          : null,
      showroomService,
    };
  }

  private toDetail(
    car: Record<string, unknown>,
    siblings: Array<{
      id: string;
      colorExterior: string | null;
      colorInterior: string | null;
      status: string;
      internalCode?: string;
      images: Array<{
        url: string;
        isCover: boolean;
        colorName: string | null;
        sortOrder: number;
      }>;
    }> = [],
    opts?: { forAdmin?: boolean },
  ) {
    const c = {
      ...car,
      images: uniqueImages((car.images as Array<{ url: string }> | undefined) ?? []),
    } as unknown as {
      id: string;
      internalCode: string;
      vin: string | null;
      plateNumber: string | null;
      year: number;
      mileage: number;
      zeroKm?: boolean;
      colorExterior: string | null;
      colorInterior: string | null;
      availableColors: string[];
      variantGroupId?: string | null;
      interiorByExterior: Record<string, string>;
      bundleActive: boolean;
      bundlePlateId: string | null;
      bundlePlateNumber: string | null;
      bundlePlatePrice: Prisma.Decimal | null;
      bundlePrice: Prisma.Decimal | null;
      customsStatus: CustomsStatus;
      insurancePrices?: Array<{
        price: Prisma.Decimal;
        thirdPartyPrice: Prisma.Decimal | null;
        comprehensivePrice: Prisma.Decimal | null;
        isActive: boolean;
        company: {
          id: string;
          slug: string;
          nameAr: string;
          nameEn: string;
          logoUrl: string;
          website: string | null;
          description: string | null;
          descriptionEn?: string | null;
          detailsThirdParty: string | null;
          detailsThirdPartyEn?: string | null;
          detailsComprehensive: string | null;
          detailsComprehensiveEn?: string | null;
          isActive: boolean;
          isIslamic: boolean;
        };
      }>;
      inspectionPrices?: Array<{
        price: Prisma.Decimal;
        isActive: boolean;
        provider: {
          id: string;
          slug: string;
          nameAr: string;
          nameEn: string;
          logoUrl: string;
          website: string | null;
          description: string | null;
          descriptionEn?: string | null;
          details: string | null;
          detailsEn?: string | null;
          isActive: boolean;
        };
      }>;
      warrantyPrices?: Array<{
        price: Prisma.Decimal;
        isActive: boolean;
        company: {
          id: string;
          slug: string;
          nameAr: string;
          nameEn: string;
          logoUrl: string;
          website: string | null;
          description: string | null;
          descriptionEn?: string | null;
          details: string | null;
          detailsEn?: string | null;
          isActive: boolean;
        };
      }>;
      fuelType: string;
      transmission: string;
      engine: string | null;
      wheelSize: string | null;
      bodyType: string;
      status: string;
      cashPrice: Prisma.Decimal;
      installmentPrice: Prisma.Decimal | null;
      downPayment: Prisma.Decimal | null;
      monthlyInstallment: Prisma.Decimal | null;
      financingMonths: number | null;
      fees: Prisma.Decimal | null;
      warranty: string | null;
      currency: string;
      isWholesale: boolean;
      badge: string | null;
      headline: string | null;
      summary: string | null;
      highlights: string[];
      headlineEn?: string | null;
      summaryEn?: string | null;
      highlightsEn?: string[];
      publicNotesEn?: string | null;
      specs: unknown;
      seats: number | null;
      videoUrl: string | null;
      publicNotes: string | null;
      internalNotes: string | null;
      make: { id: string; name: string };
      model: { id: string; name: string };
      trim: { id: string; name: string } | null;
      branch: {
        id: string;
        name: string;
        isActive?: boolean;
        logoUrl?: string | null;
        isPartner?: boolean;
        address: string | null;
        phone: string | null;
        city?: string | null;
        locationLabel?: string | null;
        lat?: Prisma.Decimal | null;
        lng?: Prisma.Decimal | null;
        mapUrl?: string | null;
        workingHours?: string | null;
      };
      images: Array<{
        id: string;
        url: string;
        sortOrder: number;
        isCover: boolean;
        colorName?: string | null;
      }>;
      videos: Array<{ id: string; url: string }>;
    };

    const storedService = (car.showroomService as string | null) ?? null;
    const showroomService = opts?.forAdmin
      ? storedService
      : publicShowroomService(storedService, c.branch);
    const trimName = c.trim?.name?.trim();
    const trimPart =
      trimName && trimName.toLowerCase() !== c.model.name.trim().toLowerCase() ? ` ${trimName}` : '';
    const customsStatus = c.customsStatus ?? 'cleared';
    const insurancePrices = (c.insurancePrices ?? [])
      .filter((p) => p.isActive && p.company?.isActive && p.company?.isIslamic)
      .map((p) => {
        const thirdPartyPrice =
          p.thirdPartyPrice != null ? Number(p.thirdPartyPrice) : Number(p.price) || 0;
        const comprehensivePrice =
          p.comprehensivePrice != null ? Number(p.comprehensivePrice) : 0;
        return {
          companyId: p.company.id,
          slug: p.company.slug,
          nameAr: p.company.nameAr,
          nameEn: p.company.nameEn,
          logoUrl: p.company.logoUrl,
          website: p.company.website,
          description: p.company.description,
          descriptionEn: p.company.descriptionEn ?? null,
          detailsThirdParty: p.company.detailsThirdParty,
          detailsThirdPartyEn: p.company.detailsThirdPartyEn ?? null,
          detailsComprehensive: p.company.detailsComprehensive,
          detailsComprehensiveEn: p.company.detailsComprehensiveEn ?? null,
          price: thirdPartyPrice,
          thirdPartyPrice,
          comprehensivePrice,
        };
      });

    const inspectionPrices = (c.inspectionPrices ?? [])
      .filter((p) => p.isActive && p.provider?.isActive)
      .map((p) => ({
        providerId: p.provider.id,
        slug: p.provider.slug,
        nameAr: p.provider.nameAr,
        nameEn: p.provider.nameEn,
        logoUrl: p.provider.logoUrl,
        website: p.provider.website,
        description: p.provider.description,
        descriptionEn: p.provider.descriptionEn ?? null,
        details: p.provider.details,
        detailsEn: p.provider.detailsEn ?? null,
        price: Number(p.price),
      }));

    const warrantyPrices = (c.warrantyPrices ?? [])
      .filter((p) => p.isActive && p.company?.isActive)
      .map((p) => ({
        companyId: p.company.id,
        slug: p.company.slug,
        nameAr: p.company.nameAr,
        nameEn: p.company.nameEn,
        logoUrl: p.company.logoUrl,
        website: p.company.website,
        description: p.company.description,
        descriptionEn: p.company.descriptionEn ?? null,
        details: p.company.details,
        detailsEn: p.company.detailsEn ?? null,
        price: Number(p.price),
      }));

    return {
      id: c.id,
      internalCode: c.internalCode,
      title: `${c.make.name} ${c.model.name}${trimPart} ${c.year}`,
      vin: c.vin,
      plateNumber: c.plateNumber,
      make: c.make,
      model: c.model,
      trim: c.trim,
      year: c.year,
      mileage: c.mileage,
      zeroKm: Boolean(c.zeroKm),
      colorExterior: c.colorExterior,
      colorInterior: c.colorInterior,
      availableColors: (() => {
        const fromSelf = (c.availableColors ?? []).filter(
          (name) => name && !name.startsWith('__'),
        );
        if (!siblings.length) return fromSelf;
        const fromGroup = siblings
          .map((s) => s.colorExterior?.trim())
          .filter((name): name is string => Boolean(name));
        return [...new Set([...fromSelf, ...fromGroup])];
      })(),
      variantGroupId: c.variantGroupId ?? null,
      colorVariants: (siblings.length ? siblings : []).map((s) => {
        const cover =
          s.images.find((img) => img.isCover)?.url ||
          s.images.find((img) => {
            const key = img.colorName?.trim();
            return key && !key.startsWith('__');
          })?.url ||
          s.images[0]?.url ||
          null;
        return {
          id: s.id,
          colorExterior: s.colorExterior,
          colorInterior: s.colorInterior,
          status: s.status,
          internalCode: s.internalCode ?? null,
          cover,
        };
      }),
      interiorByExterior: (() => {
        const raw = c.interiorByExterior as unknown;
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
        const out: Record<string, string> = {};
        for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
          if (typeof v === 'string' && v.trim()) out[k] = v.trim();
        }
        return out;
      })(),
      bundleActive: Boolean(
        c.bundleActive &&
          c.bundlePlateId &&
          c.bundlePrice != null &&
          (opts?.forAdmin || !showroomService),
      ),
      bundlePlateId: c.bundlePlateId,
      bundlePlateNumber: c.bundlePlateNumber,
      bundlePlatePrice: c.bundlePlatePrice != null ? Number(c.bundlePlatePrice) : null,
      bundlePrice: c.bundlePrice != null ? Number(c.bundlePrice) : null,
      customsStatus,
      /** للأدمن دائماً؛ للموقع العام يُعرض فقط إن كانت حرة */
      insurancePrices,
      insuranceOffers: customsStatus === 'free' ? insurancePrices : [],
      /** فحص لجميع السيارات */
      inspectionPrices,
      inspectionOffers: inspectionPrices,
      /** كفالة للسيارات الحرة فقط */
      warrantyPrices,
      warrantyOffers: customsStatus === 'free' ? warrantyPrices : [],
      fuelType: c.fuelType,
      transmission: c.transmission,
      engine: c.engine,
      wheelSize: c.wheelSize,
      bodyType: c.bodyType,
      status: c.status,
      cashPrice: Number(c.cashPrice),
      installmentPrice: c.installmentPrice ? Number(c.installmentPrice) : null,
      downPayment: c.downPayment ? Number(c.downPayment) : null,
      monthlyInstallment: c.monthlyInstallment ? Number(c.monthlyInstallment) : null,
      financingMonths: c.financingMonths,
      fees: c.fees ? Number(c.fees) : null,
      warranty: c.warranty,
      currency: c.currency,
      isWholesale: c.isWholesale,
      badge: c.badge,
      headline: c.headline,
      summary: c.summary,
      highlights: c.highlights ?? [],
      headlineEn: c.headlineEn ?? null,
      summaryEn: c.summaryEn ?? null,
      highlightsEn: c.highlightsEn ?? [],
      publicNotesEn: c.publicNotesEn ?? null,
      specs: Array.isArray(c.specs) ? c.specs : [],
      ...serializeExtras(car),
      showroomService,
      publishedAt: (car.publishedAt as Date | null) ?? null,
      seats: c.seats,
      videoUrl: c.videoUrl,
      publicNotes: c.publicNotes,
      internalNotes: c.internalNotes,
      branch:
        c.branch && (opts?.forAdmin || c.branch.isActive !== false)
          ? {
              id: c.branch.id,
              name: c.branch.name,
              logoUrl: c.branch.logoUrl ?? null,
              address: c.branch.address,
              // في PRO تتواصل قازان مع الزائر، فلا يُكشف هاتف المعرض
              phone: showroomService === 'pro' && !opts?.forAdmin ? null : c.branch.phone,
              city: c.branch.city ?? null,
              locationLabel: c.branch.locationLabel ?? null,
              workingHours: c.branch.workingHours ?? null,
              lat: c.branch.lat != null ? Number(c.branch.lat) : null,
              lng: c.branch.lng != null ? Number(c.branch.lng) : null,
              mapUrl:
                c.branch.mapUrl ||
                (c.branch.lat != null && c.branch.lng != null
                  ? `https://www.google.com/maps?q=${c.branch.lat},${c.branch.lng}`
                  : null),
            }
          : null,
      images: c.images.map((img) => ({
        id: img.id,
        url: img.url,
        sortOrder: img.sortOrder,
        isCover: img.isCover,
        colorName: img.colorName ?? null,
      })),
      /** معارض الهيكل حسب اللون — من الإعلان الحالي + إخوة المجموعة */
      galleriesByColor: (() => {
        const map: Record<string, string[]> = {};
        const push = (
          imgs: Array<{ url: string; colorName?: string | null }>,
          fallbackColor?: string | null,
        ) => {
          for (const img of imgs) {
            const key = img.colorName?.trim();
            if (key && !key.startsWith('__')) {
              if (!map[key]) map[key] = [];
              map[key].push(img.url);
              continue;
            }
            if ((!key || key === '__default__') && fallbackColor) {
              if (!map[fallbackColor]) map[fallbackColor] = [];
              map[fallbackColor].push(img.url);
            }
          }
        };
        if (siblings.length) {
          for (const s of siblings) {
            push(uniqueImages(s.images), s.colorExterior);
          }
        } else {
          push(c.images, c.colorExterior);
        }
        return map;
      })(),
      /** صور المقصورة لكل لون هيكل — من المجموعة كاملة */
      interiorsByColor: (() => {
        const map: Record<string, string[]> = {};
        const feed = (
          imgs: Array<{ url: string; colorName?: string | null }>,
          fallbackColor?: string | null,
        ) => {
          const legacy: string[] = [];
          for (const img of imgs) {
            const key = img.colorName?.trim();
            if (!key) continue;
            if (key === '__interior__') {
              legacy.push(img.url);
              continue;
            }
            if (key.startsWith('__interior__:')) {
              const exterior = key.slice('__interior__:'.length);
              if (!exterior) continue;
              if (!map[exterior]) map[exterior] = [];
              map[exterior].push(img.url);
            }
          }
          if (legacy.length && fallbackColor) {
            map[fallbackColor] = [...(map[fallbackColor] ?? []), ...legacy];
          }
        };
        if (siblings.length) {
          for (const s of siblings) feed(uniqueImages(s.images), s.colorExterior);
        } else {
          feed(c.images, c.colorExterior);
        }
        return map;
      })(),
      /** توافق خلفي */
      interiorGallery: c.images
        .filter((img) => {
          const key = img.colorName?.trim() ?? '';
          return key === '__interior__' || key.startsWith('__interior__:');
        })
        .map((img) => img.url),
      defaultGallery: c.images
        .filter((img) => {
          const key = img.colorName?.trim();
          return !key || key === '__default__';
        })
        .map((img) => img.url),
      videos: c.videos,
    };
  }
}
