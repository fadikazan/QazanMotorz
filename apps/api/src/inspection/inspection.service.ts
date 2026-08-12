import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugifyPartner } from '../partners/partners-upload.util';
import { UpsertInspectionProviderDto } from './dto/inspection.dto';
import { TranslateService } from '../common/translate.service';

const DEFAULT_PROVIDERS = [
  {
    slug: 'autoscore',
    nameAr: 'فحص أوتوسكور',
    nameEn: 'AutoScore Inspection',
    logoUrl: '/brand/inspection/autoscore.png',
    website: 'https://autoscore.com/' as string | null,
    description: 'فحص فني شامل مع تقرير رقمي للسيارة',
    details: 'يشمل فحص الهيكل، المحرك، الأنظمة الكهربائية، وتقرير رقمي مفصّل.',
    sortOrder: 1,
  },
  {
    slug: 'alsharif',
    nameAr: 'فحص الشريف',
    nameEn: 'Al-Sharif Inspection',
    logoUrl: '/brand/inspection/alsharif.png',
    website: 'https://alshareef-group.com/' as string | null,
    description: 'فحص معتمد قبل الشراء مع تقرير مفصّل',
    details: 'فحص ميداني معتمد قبل إتمام الشراء مع تقرير واضح بالنقاط والملاحظات.',
    sortOrder: 2,
  },
];

function mapProvider(p: {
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
  sortOrder: number;
}) {
  return {
    id: p.id,
    slug: p.slug,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    logoUrl: p.logoUrl,
    website: p.website,
    description: p.description,
    descriptionEn: p.descriptionEn ?? null,
    details: p.details,
    detailsEn: p.detailsEn ?? null,
    isActive: p.isActive,
    sortOrder: p.sortOrder,
  };
}

@Injectable()
export class InspectionService {
  constructor(
    private prisma: PrismaService,
    private translate: TranslateService,
  ) {}

  async ensureProviders(tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    for (const p of DEFAULT_PROVIDERS) {
      const exists = await this.prisma.inspectionProvider.findUnique({
        where: { tenantId_slug: { tenantId: tenant.id, slug: p.slug } },
      });
      if (!exists) {
        await this.prisma.inspectionProvider.create({
          data: {
            tenantId: tenant.id,
            slug: p.slug,
            nameAr: p.nameAr,
            nameEn: p.nameEn,
            logoUrl: p.logoUrl,
            website: p.website,
            description: p.description,
            details: p.details,
            isActive: true,
            sortOrder: p.sortOrder,
          },
        });
      }
    }

    return tenant.id;
  }

  async listProviders(tenantSlug = 'qazan-amman', opts?: { all?: boolean }) {
    const tenantId = await this.ensureProviders(tenantSlug);
    const rows = await this.prisma.inspectionProvider.findMany({
      where: {
        tenantId,
        ...(opts?.all ? {} : { isActive: true }),
      },
      orderBy: [{ sortOrder: 'asc' }, { nameAr: 'asc' }],
    });
    return rows.map(mapProvider);
  }

  async create(dto: UpsertInspectionProviderDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureProviders(tenantSlug);
    if (!dto.nameAr?.trim()) throw new BadRequestException('اسم شركة الفحص مطلوب');
    const nameAr = dto.nameAr.trim();
    const slug = dto.slug?.trim() || slugifyPartner(nameAr);
    const description = dto.description?.trim() || null;
    const details = dto.details?.trim() || null;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      descriptionEn: description,
      detailsEn: details,
    });
    const created = await this.prisma.inspectionProvider.create({
      data: {
        tenantId,
        slug,
        nameAr,
        nameEn: en.nameEn || nameAr,
        logoUrl: dto.logoUrl?.trim() || '/brand/inspection/autoscore.svg',
        website: dto.website?.trim() || null,
        description,
        descriptionEn: en.descriptionEn || description,
        details,
        detailsEn: en.detailsEn || details,
        isActive: dto.isActive ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    return mapProvider(created);
  }

  async update(id: string, dto: UpsertInspectionProviderDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureProviders(tenantSlug);
    const existing = await this.prisma.inspectionProvider.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Inspection provider not found');

    const touchesCopy =
      dto.nameAr !== undefined ||
      dto.description !== undefined ||
      dto.details !== undefined;
    if (!touchesCopy) {
      const updated = await this.prisma.inspectionProvider.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
          ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl.trim() }),
          ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        },
      });
      return mapProvider(updated);
    }

    const nameAr = dto.nameAr !== undefined ? dto.nameAr.trim() : existing.nameAr;
    const description =
      dto.description !== undefined ? dto.description?.trim() || null : existing.description;
    const details = dto.details !== undefined ? dto.details?.trim() || null : existing.details;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      descriptionEn: description,
      detailsEn: details,
    });

    const updated = await this.prisma.inspectionProvider.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
        nameAr,
        nameEn: en.nameEn || nameAr,
        description,
        descriptionEn: en.descriptionEn || description,
        details,
        detailsEn: en.detailsEn || details,
        ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl.trim() }),
        ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
    return mapProvider(updated);
  }

  async remove(id: string, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureProviders(tenantSlug);
    const existing = await this.prisma.inspectionProvider.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Inspection provider not found');
    await this.prisma.inspectionProvider.update({
      where: { id },
      data: { isActive: false },
    });
    return { ok: true, id };
  }
}
