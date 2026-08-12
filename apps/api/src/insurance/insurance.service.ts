import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugifyPartner } from '../partners/partners-upload.util';
import { UpsertInsuranceCompanyDto } from './dto/insurance.dto';
import { TranslateService } from '../common/translate.service';

const DEFAULT_COMPANIES = [
  {
    slug: 'islamic-insurance',
    nameAr: 'الشركة الإسلامية للتأمين',
    nameEn: 'Islamic Insurance Company',
    logoUrl: '/brand/insurance/islamic-insurance.png',
    website: 'https://www.islamicinsurance.jo/',
    detailsThirdParty: 'تغطية ضد الغير وفق أحكام التأمين الإسلامي.',
    detailsComprehensive: 'تأمين شامل متوافق مع الشريعة يغطي المركبة والطرف الثالث.',
    sortOrder: 1,
  },
  {
    slug: 'first-takaful',
    nameAr: 'الأولى للتكافل',
    nameEn: 'First Takaful',
    logoUrl: '/brand/insurance/first-takaful.png',
    website: 'https://firsttakaful.com/' as string | null,
    detailsThirdParty: 'تكافل ضد الغير بحدود تغطية واضحة.',
    detailsComprehensive: 'تكافل شامل للمركبة مع خيارات إضافية.',
    sortOrder: 2,
  },
  {
    slug: 'jordan-takaful',
    nameAr: 'التكافل الأردنية',
    nameEn: 'Jordan Takaful',
    logoUrl: '/brand/insurance/jordan-takaful.svg',
    website: null as string | null,
    detailsThirdParty: 'تغطية ضد الغير وفق نظام التكافل.',
    detailsComprehensive: 'تأمين شامل تكافلي بتفاصيل واضحة قبل التعاقد.',
    sortOrder: 3,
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
  detailsThirdParty: string | null;
  detailsThirdPartyEn?: string | null;
  detailsComprehensive: string | null;
  detailsComprehensiveEn?: string | null;
  isIslamic: boolean;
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
    detailsThirdParty: c.detailsThirdParty,
    detailsThirdPartyEn: c.detailsThirdPartyEn ?? null,
    detailsComprehensive: c.detailsComprehensive,
    detailsComprehensiveEn: c.detailsComprehensiveEn ?? null,
    isIslamic: c.isIslamic,
    isActive: c.isActive,
    sortOrder: c.sortOrder,
  };
}

@Injectable()
export class InsuranceService {
  constructor(
    private prisma: PrismaService,
    private translate: TranslateService,
  ) {}

  async ensureCompanies(tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    for (const c of DEFAULT_COMPANIES) {
      const exists = await this.prisma.insuranceCompany.findUnique({
        where: { tenantId_slug: { tenantId: tenant.id, slug: c.slug } },
      });
      if (!exists) {
        await this.prisma.insuranceCompany.create({
          data: {
            tenantId: tenant.id,
            slug: c.slug,
            nameAr: c.nameAr,
            nameEn: c.nameEn,
            logoUrl: c.logoUrl,
            website: c.website,
            detailsThirdParty: c.detailsThirdParty,
            detailsComprehensive: c.detailsComprehensive,
            isIslamic: true,
            isActive: true,
            sortOrder: c.sortOrder,
          },
        });
      }
    }

    return tenant.id;
  }

  async listCompanies(tenantSlug = 'qazan-amman', opts?: { all?: boolean }) {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const rows = await this.prisma.insuranceCompany.findMany({
      where: {
        tenantId,
        ...(opts?.all ? {} : { isActive: true, isIslamic: true }),
      },
      orderBy: [{ sortOrder: 'asc' }, { nameAr: 'asc' }],
    });
    return rows.map(mapCompany);
  }

  async create(dto: UpsertInsuranceCompanyDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    if (!dto.nameAr?.trim()) throw new BadRequestException('اسم شركة التأمين مطلوب');
    const nameAr = dto.nameAr.trim();
    const slug = dto.slug?.trim() || slugifyPartner(nameAr);
    const description = dto.description?.trim() || null;
    const detailsThirdParty = dto.detailsThirdParty?.trim() || null;
    const detailsComprehensive = dto.detailsComprehensive?.trim() || null;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      descriptionEn: description,
      detailsThirdPartyEn: detailsThirdParty,
      detailsComprehensiveEn: detailsComprehensive,
    });
    const created = await this.prisma.insuranceCompany.create({
      data: {
        tenantId,
        slug,
        nameAr,
        nameEn: en.nameEn || nameAr,
        logoUrl: dto.logoUrl?.trim() || '/brand/insurance/islamic-insurance.svg',
        website: dto.website?.trim() || null,
        description,
        descriptionEn: en.descriptionEn || description,
        detailsThirdParty,
        detailsThirdPartyEn: en.detailsThirdPartyEn || detailsThirdParty,
        detailsComprehensive,
        detailsComprehensiveEn: en.detailsComprehensiveEn || detailsComprehensive,
        isIslamic: dto.isIslamic ?? true,
        isActive: dto.isActive ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    return mapCompany(created);
  }

  async update(id: string, dto: UpsertInsuranceCompanyDto, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const existing = await this.prisma.insuranceCompany.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Insurance company not found');

    const touchesCopy =
      dto.nameAr !== undefined ||
      dto.description !== undefined ||
      dto.detailsThirdParty !== undefined ||
      dto.detailsComprehensive !== undefined;
    if (!touchesCopy) {
      const updated = await this.prisma.insuranceCompany.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
          ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl.trim() }),
          ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
          ...(dto.isIslamic !== undefined && { isIslamic: dto.isIslamic }),
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        },
      });
      return mapCompany(updated);
    }

    const nameAr = dto.nameAr !== undefined ? dto.nameAr.trim() : existing.nameAr;
    const description =
      dto.description !== undefined ? dto.description?.trim() || null : existing.description;
    const detailsThirdParty =
      dto.detailsThirdParty !== undefined
        ? dto.detailsThirdParty?.trim() || null
        : existing.detailsThirdParty;
    const detailsComprehensive =
      dto.detailsComprehensive !== undefined
        ? dto.detailsComprehensive?.trim() || null
        : existing.detailsComprehensive;
    const en = await this.translate.arToEnMap({
      nameEn: nameAr,
      descriptionEn: description,
      detailsThirdPartyEn: detailsThirdParty,
      detailsComprehensiveEn: detailsComprehensive,
    });

    const updated = await this.prisma.insuranceCompany.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug.trim() || existing.slug }),
        nameAr,
        nameEn: en.nameEn || nameAr,
        description,
        descriptionEn: en.descriptionEn || description,
        detailsThirdParty,
        detailsThirdPartyEn: en.detailsThirdPartyEn || detailsThirdParty,
        detailsComprehensive,
        detailsComprehensiveEn: en.detailsComprehensiveEn || detailsComprehensive,
        ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl.trim() }),
        ...(dto.website !== undefined && { website: dto.website?.trim() || null }),
        ...(dto.isIslamic !== undefined && { isIslamic: dto.isIslamic }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
    return mapCompany(updated);
  }

  async remove(id: string, tenantSlug = 'qazan-amman') {
    const tenantId = await this.ensureCompanies(tenantSlug);
    const existing = await this.prisma.insuranceCompany.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('Insurance company not found');
    await this.prisma.insuranceCompany.update({
      where: { id },
      data: { isActive: false },
    });
    return { ok: true, id };
  }
}
