import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenant, getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { CreateWholesaleOrderDto, QuoteWholesaleOrderDto, RegisterDealerDto } from './dto/wholesale.dto';

@Injectable()
export class WholesaleService {
  constructor(private prisma: PrismaService) {}

  private async resolveUnitPrice(carId: string, cashPrice: number, tier = 'standard') {
    const tenantId = await getTenantId(this.prisma);
    const now = new Date();
    const priceList = await this.prisma.priceList.findFirst({
      where: {
        tenantId,
        tier,
        isActive: true,
        validFrom: { lte: now },
        OR: [{ validTo: null }, { validTo: { gte: now } }],
      },
      include: { items: true },
    });
    if (!priceList) return cashPrice * 0.92;
    const item = priceList.items.find((i) => i.carId === carId || !i.carId);
    if (item?.discountPct) return cashPrice * (1 - Number(item.discountPct) / 100);
    if (item?.unitPrice && Number(item.unitPrice) > 0) return Number(item.unitPrice);
    return cashPrice * 0.92;
  }

  async catalog(tier = 'standard') {
    const tenantId = await getTenantId(this.prisma);
    const cars = await this.prisma.car.findMany({
      where: { tenantId, isWholesale: true, status: 'available', deletedAt: null },
      include: { make: true, model: true, images: { where: { isCover: true }, take: 1 } },
    });
    return Promise.all(
      cars.map(async (car) => ({
        ...car,
        wholesalePrice: await this.resolveUnitPrice(car.id, Number(car.cashPrice), tier),
      })),
    );
  }

  async listPriceLists() {
    const tenantId = await getTenantId(this.prisma);
    return this.prisma.priceList.findMany({
      where: { tenantId, isActive: true },
      include: { items: true },
    });
  }

  async registerDealer(dto: RegisterDealerDto, userId: string) {
    const tenant = await getTenant(this.prisma);
    return this.prisma.wholesaleDealer.create({
      data: {
        tenantId: tenant.id,
        userId,
        companyName: dto.companyName,
        taxId: dto.taxId,
        tier: 'standard',
        status: 'pending',
      },
    });
  }

  async listOrders(page = 1, dealerId?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, 20);
    const where = { tenantId, ...(dealerId && { dealerId }) };
    const [data, total] = await Promise.all([
      this.prisma.wholesaleOrder.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { dealer: true, items: { include: { car: true } } },
      }),
      this.prisma.wholesaleOrder.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
  }

  async createOrder(dto: CreateWholesaleOrderDto, userId: string) {
    const tenant = await getTenant(this.prisma);
    const dealer = await this.prisma.wholesaleDealer.findUnique({ where: { userId } });
    if (!dealer || dealer.status !== 'approved') {
      throw new ForbiddenException('Wholesale dealer not approved');
    }
    let subtotal = 0;
    const itemsData = [];
    for (const item of dto.items) {
      const car = await this.prisma.car.findUnique({ where: { id: item.carId } });
      if (!car) throw new NotFoundException(`Car ${item.carId} not found`);
      const unitPrice = await this.resolveUnitPrice(car.id, Number(car.cashPrice), dealer.tier);
      const lineTotal = unitPrice * item.qty;
      subtotal += lineTotal;
      itemsData.push({ carId: item.carId, qty: item.qty, unitPrice, lineTotal });
    }
    return this.prisma.wholesaleOrder.create({
      data: {
        tenantId: tenant.id,
        dealerId: dealer.id,
        subtotal,
        total: subtotal,
        currency: tenant.currency,
        notes: dto.notes,
        status: 'submitted',
        items: { create: itemsData },
      },
      include: { items: { include: { car: true } } },
    });
  }

  async quoteOrder(id: string, dto: QuoteWholesaleOrderDto) {
    const order = await this.prisma.wholesaleOrder.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    const total = Number(order.subtotal) - dto.discount;
    return this.prisma.wholesaleOrder.update({
      where: { id },
      data: { discount: dto.discount, total, status: 'quoted' },
      include: { items: { include: { car: true } }, dealer: true },
    });
  }
}
