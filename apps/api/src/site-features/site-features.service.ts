import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdateCatalogVisibilityDto,
  UpdateSiteActionFeaturesDto,
} from './dto/site-features.dto';
import {
  CATALOG_VISIBILITY_KEY,
  DEFAULT_CATALOG_VISIBILITY,
  normalizeCatalogVisibility,
  type CatalogVisibility,
} from './catalog-visibility';
import {
  DEFAULT_SITE_ACTION_FEATURES,
  normalizeSiteActionFeatures,
  type SiteActionFeatures,
} from './site-features.types';

const SETTING_KEY = 'site_action_features';

@Injectable()
export class SiteFeaturesService {
  constructor(private prisma: PrismaService) {}

  private async tenantId(slug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant.id;
  }

  async getPublic(): Promise<SiteActionFeatures> {
    const tenantId = await this.tenantId();
    const row = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId, key: SETTING_KEY } },
    });
    if (!row) return { ...DEFAULT_SITE_ACTION_FEATURES };
    return normalizeSiteActionFeatures(row.value);
  }

  async getAdmin(): Promise<SiteActionFeatures> {
    return this.getPublic();
  }

  async update(dto: UpdateSiteActionFeaturesDto): Promise<SiteActionFeatures> {
    const tenantId = await this.tenantId();
    const current = await this.getPublic();
    const next = normalizeSiteActionFeatures({
      ...current,
      ...(dto.booking !== undefined && { booking: dto.booking }),
      ...(dto.catalogPdf !== undefined && { catalogPdf: dto.catalogPdf }),
      ...(dto.deposit !== undefined && { deposit: dto.deposit }),
      ...(dto.financing !== undefined && { financing: dto.financing }),
    });

    await this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key: SETTING_KEY } },
      create: {
        tenantId,
        key: SETTING_KEY,
        group: 'site',
        value: next,
      },
      update: { value: next },
    });

    return next;
  }

  async getCatalogVisibility(tenantId?: string): Promise<CatalogVisibility> {
    const id = tenantId ?? (await this.tenantId());
    const row = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId: id, key: CATALOG_VISIBILITY_KEY } },
    });
    if (!row) return { ...DEFAULT_CATALOG_VISIBILITY };
    return normalizeCatalogVisibility(row.value);
  }

  async updateCatalogVisibility(
    dto: UpdateCatalogVisibilityDto,
  ): Promise<CatalogVisibility> {
    const tenantId = await this.tenantId();
    const current = await this.getCatalogVisibility(tenantId);
    const next = normalizeCatalogVisibility({
      ...current,
      ...(dto.cars !== undefined && { cars: dto.cars }),
      ...(dto.plates !== undefined && { plates: dto.plates }),
    });

    await this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key: CATALOG_VISIBILITY_KEY } },
      create: {
        tenantId,
        key: CATALOG_VISIBILITY_KEY,
        group: 'site',
        value: next,
      },
      update: { value: next },
    });

    return next;
  }
}
