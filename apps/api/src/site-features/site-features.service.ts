import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdateCatalogVisibilityDto,
  UpdateHomeContentDto,
  UpdateHomeHeroDto,
  UpdateSiteActionFeaturesDto,
} from './dto/site-features.dto';
import { HOME_CONTENT_KEY, normalizeHomeContent, type HomeContent } from './home-content';
import {
  CATALOG_VISIBILITY_KEY,
  DEFAULT_CATALOG_VISIBILITY,
  normalizeCatalogVisibility,
  SITE_SECTION_KEYS,
  type CatalogVisibility,
} from './catalog-visibility';
import {
  DEFAULT_SITE_ACTION_FEATURES,
  normalizeSiteActionFeatures,
  type SiteActionFeatures,
} from './site-features.types';

const SETTING_KEY = 'site_action_features';
const HOME_HERO_KEY = 'home_hero';

export type HomeHero = { carId: string | null };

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

  async getHomeHero(): Promise<HomeHero> {
    const tenantId = await this.tenantId();
    const row = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId, key: HOME_HERO_KEY } },
    });
    const carId = (row?.value as { carId?: unknown } | null)?.carId;
    return { carId: typeof carId === 'string' ? carId : null };
  }

  async updateHomeHero(dto: UpdateHomeHeroDto): Promise<HomeHero> {
    const tenantId = await this.tenantId();
    const carId = dto.carId ?? null;
    if (carId) {
      const car = await this.prisma.car.findFirst({
        where: { id: carId, tenantId, deletedAt: null },
        select: { id: true },
      });
      if (!car) throw new NotFoundException('Car not found');
    }
    const value: HomeHero = { carId };
    await this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key: HOME_HERO_KEY } },
      create: { tenantId, key: HOME_HERO_KEY, group: 'site', value },
      update: { value },
    });
    return value;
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
    const changes = Object.fromEntries(
      SITE_SECTION_KEYS.filter((k) => dto[k] !== undefined).map((k) => [k, dto[k]]),
    );
    const next = normalizeCatalogVisibility({ ...current, ...changes });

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

  async getHomeContent(): Promise<HomeContent> {
    const tenantId = await this.tenantId();
    const row = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId, key: HOME_CONTENT_KEY } },
    });
    return normalizeHomeContent(row?.value);
  }

  async updateHomeContent(dto: UpdateHomeContentDto): Promise<HomeContent> {
    const tenantId = await this.tenantId();
    const value = normalizeHomeContent(dto);
    await this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key: HOME_CONTENT_KEY } },
      create: { tenantId, key: HOME_CONTENT_KEY, group: 'site', value },
      update: { value },
    });
    return value;
  }
}
