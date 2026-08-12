import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugifyPartner } from '../partners/partners-upload.util';
import { UpsertWarrantyCompanyDto } from './dto/warranty.dto';
import { TranslateService } from '../common/translate.service';

const DEFAULT_COMPANIES = [
  {
    slug: 'autohub',
    nameAr: 'أوتو هب',
    nameEn: 'Auto Hub',
    logoUrl: '/brand/warranty/autohub.png',
    website: 'https://joautohub.com/' as string | null,
    description: 'كفالة سيارات مرخّصة في الأردن',
    details:
      'شركة كفالة مرخّصة تقدّم تغطية كفالة للسيارات الحرة وفق شروط واضحة ومدد قابلة للاختيار.',
    sortOrder: 1,
  },
];

function mapCompany(c: {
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
    id: c.id,
    slug: c.slug,
    nameAr: c.nameAr,
    nameEn: c.nameEn,
    logoUrl: c.logoUrl,
    website: c.website,
    description: c.description,
    descriptionEn: c.descriptionEn ?? null,
    details: c.details,
    detailsEn: c.detailsEn ?? null,
    isActive: c.isActive,
    sortOrder: c.sortOrder,
  };
}

@Injectable()
export class WarrantyService {
  constructor(
    private prisma: PrismaService,
    private translate: TranslateService,
  ) {}

  async ensureCompanies(tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    for (const c of DEFAULT_COMPANIES) {
      const exists = await this.prisma.warrantyCompany.findUnique({
        where: { tenantId_slug: { tenantId: tenant.id, slug: c.slug } },
      });
      if (!exists) {
        await this.prisma.warrantyCompany.create({
          data: {
            tenantId: tenant.id,
            slug: c.slug,
            nameAr: c.nameAr,
            nameEn: c.nameEn,
            logoUrl: c.logoUrl,
            website: c.website,
            description: c.description,
            details: c.details,
            isActive: true,
            sortOrder: c.sortOrder,
          },
        });
      } else if (exists.logoUrl?.endsWith('.svg') && c.logoUrl.endsWith('.png')) {
        await this.prisma.warrantyCompany.update({
          where: { id: exists.id },
          data: { logoUrl: c.logoUrl },
        });
      }
    }

    return tenant.id;
  }

  async listCompanies(tenantSlug = 'qazan-amman', opts?: { all?: boolean }) {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const rows = await this.prisma.warrantyCompany.findMany({
      where: {
        tenantId,
        ...(opts?.all ? {} : { isActive: true }),
      },
      orderBy: [{ sortOrder: 'asc' }, { nameAr: 'asc' }],
    });
    return rows.map(mapCompany);
  }

  async create(dto: UpsertWarrantyCompanyDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    if (!dto.nameAr?.trim()) throw new BadRequestException('اسم شركة الكفالة مطلوب');
    const nameAr = dto.nameAr.trim();
    const slug = dto.slug?.trim() || slugifyPartner(nameAr);
    const description = dto.description?.trim() || null;
    const details = dto.details?.trim() || null;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      descriptionEn: description,
      detailsEn: details,
    });
    const created = await this.prisma.warrantyCompany.create({
      data: {
        tenantId,
        slug,
        nameAr,
        nameEn: en.nameEn || nameAr,
        logoUrl: dto.logoUrl?.trim() || '/brand/warranty/autohub.png',
        website: dto.website?.trim() || null,
        description,
        descriptionEn: en.descriptionEn || description,
        details,
        detailsEn: en.detailsEn || details,
        isActive: dto.isActive ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    return mapCompany(created);
  }

  async update(id: string, dto: UpsertWarrantyCompanyDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const existing = await this.prisma.warrantyCompany.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Warranty company not found');

    const touchesCopy =
      dto.nameAr !== undefined ||
      dto.description !== undefined ||
      dto.details !== undefined;
    if (!touchesCopy) {
      const updated = await this.prisma.warrantyCompany.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
          ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl.trim() }),
          ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        },
      });
      return mapCompany(updated);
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

    const updated = await this.prisma.warrantyCompany.update({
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
    return mapCompany(updated);
  }

  async remove(id: string, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const existing = await this.prisma.warrantyCompany.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Warranty company not found');
    await this.prisma.warrantyCompany.update({
      where: { id },
      data: { isActive: false },
    });
    return { ok: true, id };
  }
}
