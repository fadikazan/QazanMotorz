import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  computeBundlePrice,
  computePlateDiscount,
  defaultPremiumPlates,
  type PremiumPlateRecord,
} from './default-plates';
import { CreatePlateDto, UpdatePlateDto } from './dto/plates.dto';
import { SiteFeaturesService } from '../site-features/site-features.service';

const SETTING_KEY = 'premium_plates';

function isPlateSellable(p: PremiumPlateRecord) {
  return p.isActive && !p.isSold && Number(p.price) > 0;
}

@Injectable()
export class PlatesService {
  constructor(
    private prisma: PrismaService,
    private siteFeatures: SiteFeaturesService,
  ) {}

  private async tenantId(slug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant.id;
  }

  private async loadAll(tenantId: string): Promise<PremiumPlateRecord[]> {
    const defaults = defaultPremiumPlates();
    const row = await this.prisma.setting.findUnique({
      where: { tenantId_key: { tenantId, key: SETTING_KEY } },
    });
    if (!row || !Array.isArray(row.value)) {
      await this.prisma.setting.upsert({
        where: { tenantId_key: { tenantId, key: SETTING_KEY } },
        create: {
          tenantId,
          key: SETTING_KEY,
          group: 'plates',
          value: defaults,
        },
        update: { value: defaults },
      });
      return defaults;
    }

    // دمج أي أرقام جديدة من البذرة مع الإبقاء على تعديلات الأدمن
    const stored = row.value as unknown as PremiumPlateRecord[];
    const byId = new Map(stored.map((p) => [p.id, p]));
    let changed = false;
    for (const seed of defaults) {
      if (!byId.has(seed.id)) {
        byId.set(seed.id, seed);
        changed = true;
      }
    }
    const merged = Array.from(byId.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    if (changed) await this.saveAll(tenantId, merged);
    return merged;
  }

  private async saveAll(tenantId: string, plates: PremiumPlateRecord[]) {
    await this.prisma.setting.upsert({
      where: { tenantId_key: { tenantId, key: SETTING_KEY } },
      create: {
        tenantId,
        key: SETTING_KEY,
        group: 'plates',
        value: plates,
      },
      update: { value: plates },
    });
  }

  private withComputed(plate: PremiumPlateRecord, carPrice?: number) {
    const discountAmount = computePlateDiscount(plate);
    return {
      ...plate,
      discountAmount,
      bundlePrice:
        carPrice != null && Number.isFinite(carPrice) && carPrice > 0
          ? computeBundlePrice(carPrice, plate)
          : null,
    };
  }

  async listPublic(opts?: { carPrice?: number; all?: boolean }) {
    const tenantId = await this.tenantId();
    const catalog = await this.siteFeatures.getCatalogVisibility(tenantId);
    if (!catalog.plates) return [];

    const all = await this.loadAll(tenantId);
    const list = opts?.all ? all : all.filter(isPlateSellable);
    return list
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((p) => this.withComputed(p, opts?.carPrice));
  }

  /** أرقام صالحة للبيع/الباقة: مفعّلة، غير مباعة، وسعرها أكبر من صفر */
  async sellablePlateIds(tenantId: string): Promise<Set<string>> {
    const all = await this.loadAll(tenantId);
    return new Set(all.filter(isPlateSellable).map((p) => p.id));
  }

  async listAdmin() {
    const tenantId = await this.tenantId();
    const all = await this.loadAll(tenantId);
    return all
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((p) => this.withComputed(p));
  }

  private normalizeNumber(raw: string): { number: string; code: string; digits: string } {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, '');
    const m = cleaned.match(/^(\d{1,2})-?([0-9xX]{2,5})$/);
    if (!m) {
      throw new BadRequestException(
        'صيغة الرقم غير صحيحة — استخدم مثل 12-2122 أو 11-1231x',
      );
    }
    const code = String(Number(m[1]));
    const digits = m[2]!.toLowerCase();
    return { number: `${code}-${digits}`, code, digits };
  }

  async create(dto: CreatePlateDto) {
    const tenantId = await this.tenantId();
    const all = await this.loadAll(tenantId);
    const { number, code, digits } = this.normalizeNumber(dto.number);

    if (all.some((p) => p.number === number)) {
      throw new BadRequestException(`الرقم ${number} موجود مسبقاً`);
    }

    const maxOrder = all.reduce((m, p) => Math.max(m, p.sortOrder ?? 0), -1);
    const plate: PremiumPlateRecord = {
      id: `plt-${randomBytes(4).toString('hex')}`,
      number,
      code,
      digits,
      price: Math.round(Number(dto.price) || 0),
      currency: 'JOD',
      discountType: dto.discountType ?? 'percent',
      discountValue:
        dto.discountValue != null ? Number(dto.discountValue) : 8,
      isActive: dto.isActive !== false,
      isSold: false,
      sortOrder: maxOrder + 1,
      noteAr: dto.noteAr,
      noteEn: dto.noteEn,
    };

    all.push(plate);
    await this.saveAll(tenantId, all);
    return this.withComputed(plate);
  }

  async update(id: string, dto: UpdatePlateDto) {
    const tenantId = await this.tenantId();
    const all = await this.loadAll(tenantId);
    const idx = all.findIndex((p) => p.id === id);
    if (idx < 0) throw new NotFoundException('الرقم غير موجود');
    const current = all[idx]!;
    all[idx] = {
      ...current,
      ...(dto.price !== undefined && { price: Number(dto.price) }),
      ...(dto.discountType !== undefined && { discountType: dto.discountType }),
      ...(dto.discountValue !== undefined && {
        discountValue: Number(dto.discountValue),
      }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      ...(dto.isSold !== undefined && { isSold: dto.isSold }),
      ...(dto.noteAr !== undefined && { noteAr: dto.noteAr }),
      ...(dto.noteEn !== undefined && { noteEn: dto.noteEn }),
    };
    await this.saveAll(tenantId, all);
    return this.withComputed(all[idx]!);
  }
}
