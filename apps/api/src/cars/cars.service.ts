import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, CarStatus } from '@qazan/db';
import { PrismaService } from '../prisma/prisma.service';
import { SearchService } from '../search/search.service';
import { CarFiltersDto, CreateCarDto } from './dto/car.dto';

@Injectable()
export class CarsService {
  constructor(
    private prisma: PrismaService,
    private searchService: SearchService,
  ) {}

  async findAll(filters: CarFiltersDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CarWhereInput = {
      tenantId: tenant.id,
      deletedAt: null,
    };
    if (filters.status && filters.status !== 'all') {
      where.status = filters.status as CarStatus;
    } else if (!filters.status) {
      where.status = 'available';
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
          include: { make: true, model: true, images: { where: { isCover: true }, take: 1 } },
        });
        const ordered = ids.map((id) => cars.find((c) => c.id === id)).filter(Boolean) as typeof cars;
        return {
          data: ordered.map((car) => this.toListItem(car)),
          meta: { page, limit, total: ordered.length, totalPages: 1 },
        };
      }
    }

    const [cars, total] = await Promise.all([
      this.prisma.car.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          make: true,
          model: true,
          images: { where: { isCover: true }, take: 1 },
        },
      }),
      this.prisma.car.count({ where }),
    ]);

    return {
      data: cars.map((car) => this.toListItem(car)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const car = await this.prisma.car.findFirst({
      where: { id, deletedAt: null },
      include: {
        make: true,
        model: true,
        trim: true,
        branch: true,
        images: { orderBy: { sortOrder: 'asc' } },
        videos: true,
      },
    });
    if (!car) throw new NotFoundException('Car not found');
    return this.toDetail(car);
  }

  async create(dto: CreateCarDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const count = await this.prisma.car.count({ where: { tenantId: tenant.id } });
    const prefix = tenant.country === 'JO' ? 'JO-AMM' : tenant.country;
    const internalCode = `${prefix}-${String(count + 1).padStart(6, '0')}`;

    const car = await this.prisma.car.create({
      data: {
        tenantId: tenant.id,
        branchId: dto.branchId,
        internalCode,
        makeId: dto.makeId,
        modelId: dto.modelId,
        trimId: dto.trimId,
        year: dto.year,
        vin: dto.vin,
        plateNumber: dto.plateNumber,
        colorExterior: dto.colorExterior,
        fuelType: dto.fuelType,
        transmission: dto.transmission,
        engine: dto.engine,
        mileage: dto.mileage,
        bodyType: dto.bodyType ?? 'sedan',
        status: 'pending',
        cashPrice: dto.cashPrice,
        purchasePrice: dto.purchasePrice,
        currency: tenant.currency,
        internalNotes: dto.internalNotes,
        isWholesale: dto.isWholesale ?? false,
      },
      include: { make: true, model: true },
    });

    return this.toDetail(car);
  }

  async updateStatus(id: string, status: CarStatus) {
    const car = await this.prisma.car.update({
      where: { id },
      data: {
        status,
        publishedAt: status === 'available' ? new Date() : undefined,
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

  async search(query: string, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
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

  private toListItem(car: {
    id: string;
    internalCode: string;
    year: number;
    mileage: number;
    cashPrice: Prisma.Decimal;
    currency: string;
    monthlyInstallment: Prisma.Decimal | null;
    status: CarStatus;
    fuelType: string;
    transmission: string;
    make: { name: string };
    model: { name: string };
    images: Array<{ url: string }>;
  }) {
    return {
      id: car.id,
      internalCode: car.internalCode,
      title: `${car.make.name} ${car.model.name} ${car.year}`,
      make: car.make.name,
      model: car.model.name,
      year: car.year,
      mileage: car.mileage,
      cashPrice: Number(car.cashPrice),
      currency: car.currency,
      monthlyInstallment: car.monthlyInstallment ? Number(car.monthlyInstallment) : null,
      cover: car.images[0]?.url ?? null,
      status: car.status,
      fuelType: car.fuelType,
      transmission: car.transmission,
    };
  }

  private toDetail(car: Record<string, unknown>) {
    const c = car as {
      id: string;
      internalCode: string;
      vin: string | null;
      plateNumber: string | null;
      year: number;
      mileage: number;
      colorExterior: string | null;
      colorInterior: string | null;
      fuelType: string;
      transmission: string;
      engine: string | null;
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
      internalNotes: string | null;
      make: { id: string; name: string };
      model: { id: string; name: string };
      trim: { id: string; name: string } | null;
      branch: { id: string; name: string; address: string | null; phone: string | null };
      images: Array<{ id: string; url: string; sortOrder: number; isCover: boolean }>;
      videos: Array<{ id: string; url: string }>;
    };

    return {
      id: c.id,
      internalCode: c.internalCode,
      title: `${c.make.name} ${c.model.name} ${c.year}`,
      vin: c.vin,
      plateNumber: c.plateNumber,
      make: c.make,
      model: c.model,
      trim: c.trim,
      year: c.year,
      mileage: c.mileage,
      colorExterior: c.colorExterior,
      colorInterior: c.colorInterior,
      fuelType: c.fuelType,
      transmission: c.transmission,
      engine: c.engine,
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
      branch: c.branch,
      images: c.images,
      videos: c.videos,
    };
  }
}
