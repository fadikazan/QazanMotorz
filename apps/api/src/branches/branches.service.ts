import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@qazan/db';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';

@Injectable()
export class BranchesService {
  constructor(private prisma: PrismaService) {}

  private async tenantId(slug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant.id;
  }

  private mapBranch(b: {
    id: string;
    name: string;
    logoUrl?: string | null;
    address: string | null;
    city: string | null;
    locationLabel: string | null;
    phone: string | null;
    workingHours: string | null;
    description: string | null;
    lat: Prisma.Decimal | null;
    lng: Prisma.Decimal | null;
    mapUrl: string | null;
    isActive: boolean;
    isPartner: boolean;
    _count?: { cars: number };
  }) {
    return {
      id: b.id,
      name: b.name,
      logoUrl: b.logoUrl ?? null,
      address: b.address,
      city: b.city,
      locationLabel: b.locationLabel,
      phone: b.phone,
      workingHours: b.workingHours,
      description: b.description,
      lat: b.lat != null ? Number(b.lat) : null,
      lng: b.lng != null ? Number(b.lng) : null,
      mapUrl:
        b.mapUrl ||
        (b.lat != null && b.lng != null
          ? `https://www.google.com/maps?q=${b.lat},${b.lng}`
          : null),
      isActive: b.isActive,
      isPartner: b.isPartner,
      carsCount: b._count?.cars ?? undefined,
    };
  }

  /** فروع قازان النشطة للموقع العام — بدون المعارض الشريكة */
  async listPublic() {
    const tenantId = await this.tenantId();
    const rows = await this.prisma.branch.findMany({
      where: { tenantId, isActive: true, isPartner: false, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
    });
    return rows.map((b) => this.mapBranch(b));
  }

  /** كل الفروع للأدمن */
  async listAdmin() {
    const tenantId = await this.tenantId();
    const rows = await this.prisma.branch.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
    });
    return rows.map((b) => this.mapBranch(b));
  }

  async findOne(id: string) {
    const b = await this.prisma.branch.findFirst({
      where: { id, deletedAt: null },
      include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
    });
    if (!b) throw new NotFoundException('الفرع غير موجود');
    // مسار عام: هاتف المعرض الشريك يظهر فقط في صفحة سيارته المجانية
    return { ...this.mapBranch(b), phone: b.isPartner ? null : b.phone };
  }

  async create(dto: CreateBranchDto) {
    const tenantId = await this.tenantId();
    const b = await this.prisma.branch.create({
      data: {
        tenantId,
        name: dto.name,
        logoUrl: dto.logoUrl?.trim() || null,
        address: dto.address,
        city: dto.city,
        locationLabel: dto.locationLabel,
        phone: dto.phone,
        workingHours: dto.workingHours,
        description: dto.description,
        lat: dto.lat,
        lng: dto.lng,
        mapUrl: dto.mapUrl,
        isActive: dto.isActive ?? false,
        isPartner: dto.isPartner ?? false,
      },
      include: { _count: { select: { cars: true } } },
    });
    return this.mapBranch(b);
  }

  async update(id: string, dto: UpdateBranchDto) {
    const existing = await this.prisma.branch.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('الفرع غير موجود');

    const b = await this.prisma.branch.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl?.trim() || null }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.locationLabel !== undefined && { locationLabel: dto.locationLabel }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.workingHours !== undefined && { workingHours: dto.workingHours }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.lat !== undefined && { lat: dto.lat }),
        ...(dto.lng !== undefined && { lng: dto.lng }),
        ...(dto.mapUrl !== undefined && { mapUrl: dto.mapUrl }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.isPartner !== undefined && { isPartner: dto.isPartner }),
      },
      include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
    });
    return this.mapBranch(b);
  }

  async remove(id: string) {
    const existing = await this.prisma.branch.findFirst({
      where: { id, deletedAt: null },
      include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
    });
    if (!existing) throw new NotFoundException('الفرع غير موجود');
    if (existing._count.cars > 0) {
      // تعطيل بدل الحذف إن وُجدت سيارات
      const b = await this.prisma.branch.update({
        where: { id },
        data: { isActive: false },
        include: { _count: { select: { cars: { where: { deletedAt: null } } } } },
      });
      return { ...this.mapBranch(b), deactivated: true as const };
    }
    await this.prisma.branch.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { ok: true, id };
  }
}
