import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { findOemSpec, oemToSpecRows, type OemMatch } from './oem-car-specs';

export class CarAiAssistDto {
  @IsString()
  make!: string;

  @IsString()
  model!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1990)
  year!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trimName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fuelType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bodyType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  engine?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  colorExterior?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  mileage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  cashPrice?: number;
}

export type CarAiSuggestion = {
  trimName?: string;
  fuelType?: string;
  transmission?: string;
  bodyType?: string;
  engine?: string;
  wheelSize?: string;
  warranty?: string;
  seats?: number;
  badge?: string;
  headline?: string;
  summary?: string;
  highlights?: string[];
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;
  publicNotes?: string;
  /** oem = مواصفات مصنّع مؤكدة | openai = نموذج مع قيد OEM | none = لا مواصفات مؤكدة */
  source: 'oem' | 'openai' | 'none';
  oemSource?: string;
  confidence?: 'exact' | 'model' | 'partial';
};

const FUEL_AR: Record<string, string> = {
  electric: 'كهرباء',
  hybrid: 'هايبرد',
  petrol: 'بنزين',
  diesel: 'ديزل',
};

const BODY_AR: Record<string, string> = {
  sedan: 'سيدان',
  suv: 'SUV',
  hatchback: 'هاتشباك',
  coupe: 'كوبيه',
  pickup: 'بيك أب',
  van: 'فان',
  other: 'أخرى',
};

@Injectable()
export class CarAiService {
  private readonly logger = new Logger(CarAiService.name);

  async suggest(dto: CarAiAssistDto): Promise<CarAiSuggestion> {
    const make = dto.make?.trim();
    const model = dto.model?.trim();
    if (!make || !model) {
      throw new BadRequestException('اختر الماركة والموديل أولاً');
    }

    const oem = findOemSpec({
      make,
      model,
      year: dto.year,
      trimName: dto.trimName,
    });

    // 1) بيانات الشركة المصنّعة أولاً — مصدر الحقيقة للمواصفات الفنية
    if (oem) {
      const built = this.fromOem(dto, oem);
      // اختياري: تحسين النص التسويقي فقط عبر OpenAI مع تثبيت المواصفات OEM
      if (process.env.OPENAI_API_KEY && process.env.OPENAI_ENHANCE_COPY === '1') {
        try {
          const enhanced = await this.enhanceCopyOnly(dto, built, oem);
          if (enhanced) return enhanced;
        } catch (err) {
          this.logger.warn(`OpenAI copy enhance skipped: ${String(err)}`);
        }
      }
      return built;
    }

    // 2) لا تطابق OEM — لا نخترع أرقاماً. نطلب من OpenAI استخدام بيانات مصنّع فقط أو null
    if (process.env.OPENAI_API_KEY) {
      try {
        const fromAi = await this.fromOpenAiStrict(dto);
        if (fromAi) return fromAi;
      } catch (err) {
        this.logger.warn(`OpenAI strict OEM failed: ${String(err)}`);
      }
    }

    return this.noOemFallback(dto);
  }

  private fromOem(dto: CarAiAssistDto, oem: OemMatch): CarAiSuggestion {
    const t = oem.trim;
    const title = `${oem.model.make} ${oem.model.model} ${t.name} ${dto.year}`;
    const fuelLabel = FUEL_AR[t.fuelType] ?? t.fuelType;
    const bodyLabel = BODY_AR[t.bodyType] ?? t.bodyType;
    const zeroKm = (dto.mileage ?? 0) === 0;
    const rangeText = t.rangeKm ? `${t.rangeKm.value} كم (${t.rangeKm.cycle})` : null;

    const summaryParts = [
      `${title} — مواصفات وفق بيانات الشركة المصنّعة (${oem.trim.source}).`,
      `فئة ${bodyLabel} بوقود ${fuelLabel}${t.engine ? `، ${t.engine}` : ''}.`,
    ];
    if (rangeText) summaryParts.push(`المدى الرسمي: ${rangeText}.`);
    if (dto.colorExterior) summaryParts.push(`اللون الخارجي: ${dto.colorExterior}.`);
    if (zeroKm) summaryParts.push('العداد صفر وجاهزة للمعاينة في المعرض.');
    else summaryParts.push('متاحة للمعاينة في معرض قازان موتورز.');
    if (dto.cashPrice && dto.cashPrice > 0) {
      summaryParts.push(
        `السعر النقدي المعروض ${dto.cashPrice.toLocaleString('en-US')} دينار — مع عروض تمويل عبر البنوك الشريكة.`,
      );
    }

    const badge =
      t.fuelType === 'electric' ? 'كهربائية' : t.fuelType === 'hybrid' ? 'هايبرد' : zeroKm ? 'عداد صفر' : 'مواصفات المصنّع';

    return {
      trimName: t.name,
      fuelType: t.fuelType,
      transmission: t.transmission,
      bodyType: t.bodyType,
      engine: t.engine,
      wheelSize: t.wheelSize,
      warranty: t.warranty,
      seats: t.seats,
      badge,
      headline: `${title} — ${
        t.fuelType === 'electric'
          ? 'مواصفات رسمية من الشركة المصنّعة'
          : 'بيانات فنية معتمدة من المصنّع'
      }`,
      summary: summaryParts.join(' '),
      highlights: t.highlights,
      specs: oemToSpecRows(t),
      publicNotes: `المواصفات الفنية من: ${t.source}. قد تختلف التجهيزات الفعلية للسيارة الموجودة في المعرض حسب رقم الشاصي والسوق؛ يُرجى التأكيد عند المعاينة.`,
      source: 'oem',
      oemSource: t.source,
      confidence: oem.confidence,
    };
  }

  /** لا مواصفات OEM مخزّنة — لا نكتب أرقاماً تقديرية */
  private noOemFallback(dto: CarAiAssistDto): CarAiSuggestion {
    const title = `${dto.make} ${dto.model}${dto.trimName ? ` ${dto.trimName}` : ''} ${dto.year}`;
    return {
      badge: 'يتطلب مواصفات المصنّع',
      headline: `${title} — أدخل المواصفات من كتالوج الشركة المصنّعة`,
      summary: `${title} جاهزة للإدخال في المخزون. لم تُعثر على مواصفات مؤكدة لهذا الموديل في قاعدة بيانات المصنّعين لدينا — لا تُعبَّأ أرقام المدى/البطارية/القوة تلقائياً لتجنب معلومات غير دقيقة.`,
      highlights: [
        'راجع كتالوج الشركة المصنّعة أو ورقة المواصفات الرسمية',
        'ثبّت الفئة (Trim) ثم أعد تجربة مساعدة AI',
        'يمكن إضافة الموديل لاحقاً لقاعدة مواصفات OEM',
      ],
      specs: [],
      publicNotes:
        'لم تُؤكَّد المواصفات من الشركة المصنّعة تلقائياً. عبّئ الجدول يدوياً من المصدر الرسمي فقط.',
      source: 'none',
      // أبقِ الحقول الفنية التي أدخلها المستخدم إن وُجدت — لا نغيّرها بتخمين
      ...(dto.fuelType ? { fuelType: dto.fuelType } : {}),
      ...(dto.bodyType ? { bodyType: dto.bodyType } : {}),
      ...(dto.engine ? { engine: dto.engine } : {}),
      ...(dto.trimName ? { trimName: dto.trimName } : {}),
    };
  }

  private async fromOpenAiStrict(dto: CarAiAssistDto): Promise<CarAiSuggestion | null> {
    const key = process.env.OPENAI_API_KEY!;
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const prompt = `أنت مهندس مواصفات سيارات لمعرض في الأردن. مهمتك استخدام معلومات الشركة المصنّعة المؤكدة فقط.

قواعد صارمة:
1) المواصفات الفنية (مدى، بطارية، قوة، شحن، دفع، مقاعد، جنط، ضمان) يجب أن تكون من بيانات رسمية للمصنّع (كتالوج / ورقة مواصفات) مع ذكر دورة القياس (WLTP أو EPA أو CLTC).
2) إذا لم تكن متأكداً من رقم ما → ضع null ولا تخمّن.
3) لا تستخدم تقديرات أو "~تقريبي" للأرقام الفنية.
4) النص التسويقي (headline/summary/highlights) يُبنى فقط على المواصفات المؤكدة التي أرجعتها.
5) أرجع JSON فقط:
{
  "verified": true|false,
  "oemSource": "string|null",
  "trimName": "string|null",
  "fuelType": "electric|hybrid|petrol|diesel|null",
  "transmission": "auto|manual|cvt|null",
  "bodyType": "sedan|suv|hatchback|coupe|pickup|van|other|null",
  "engine": "string|null",
  "wheelSize": "string|null",
  "warranty": "string|null",
  "seats": number|null,
  "badge": "string|null",
  "headline": "string|null",
  "summary": "string|null",
  "highlights": ["..."] ,
  "specs": [{"label":"...","value":"...","labelEn":"...","valueEn":"..."}],
  "publicNotes": "string|null"
}
إذا verified=false اترك الحقول الفنية null.

السيارة: ${dto.make} ${dto.model} ${dto.year}
الفئة: ${dto.trimName || 'غير محددة'}
الوقود المدخل: ${dto.fuelType || '—'}
الهيكل المدخل: ${dto.bodyType || '—'}
`;

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You only output manufacturer-verified vehicle specs as JSON. Never invent numbers. Prefer null over estimates.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as Record<string, unknown>;

    if (parsed.verified !== true) {
      return {
        ...this.noOemFallback(dto),
        source: 'openai',
        publicNotes:
          'لم يؤكد نموذج الذكاء الاصطناعي مواصفات رسمية من المصنّع. عبّئ يدوياً من الكتالوج الرسمي.',
      };
    }

    const specs = Array.isArray(parsed.specs)
      ? (parsed.specs as Array<Record<string, unknown>>)
          .map((s) => ({
            label: String(s.label ?? ''),
            value: String(s.value ?? ''),
            ...(s.labelEn ? { labelEn: String(s.labelEn) } : {}),
            ...(s.valueEn ? { valueEn: String(s.valueEn) } : {}),
          }))
          .filter((s) => s.label && s.value)
      : [];

    if (!specs.length && !parsed.engine) {
      return this.noOemFallback(dto);
    }

    return {
      trimName: this.strOrUndef(parsed.trimName) ?? dto.trimName,
      fuelType: this.enumOrUndef(parsed.fuelType, ['electric', 'hybrid', 'petrol', 'diesel']),
      transmission: this.enumOrUndef(parsed.transmission, ['auto', 'manual', 'cvt']),
      bodyType: this.enumOrUndef(parsed.bodyType, [
        'sedan',
        'suv',
        'hatchback',
        'coupe',
        'pickup',
        'van',
        'other',
      ]),
      engine: this.strOrUndef(parsed.engine),
      wheelSize: this.strOrUndef(parsed.wheelSize),
      warranty: this.strOrUndef(parsed.warranty),
      seats: typeof parsed.seats === 'number' && parsed.seats > 0 ? parsed.seats : undefined,
      badge: this.strOrUndef(parsed.badge),
      headline: this.strOrUndef(parsed.headline),
      summary: this.strOrUndef(parsed.summary),
      highlights: Array.isArray(parsed.highlights)
        ? (parsed.highlights as unknown[]).map(String).filter(Boolean).slice(0, 8)
        : [],
      specs,
      publicNotes:
        this.strOrUndef(parsed.publicNotes) ??
        `مواصفات وفق: ${String(parsed.oemSource ?? 'الشركة المصنّعة')}. أكّدها عند المعاينة.`,
      source: 'openai',
      oemSource: this.strOrUndef(parsed.oemSource),
      confidence: 'partial',
    };
  }

  private async enhanceCopyOnly(
    dto: CarAiAssistDto,
    base: CarAiSuggestion,
    oem: OemMatch,
  ): Promise<CarAiSuggestion | null> {
    const key = process.env.OPENAI_API_KEY!;
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Rewrite Arabic dealership marketing copy only. Do not change any technical numbers or specs.',
          },
          {
            role: 'user',
            content: `حسّن headline و summary و badge بالعربية لمعرض قازان موتورز دون تغيير أي مواصفة فنية.
المواصفات المثبتة: ${JSON.stringify({
              source: oem.trim.source,
              trim: oem.trim.name,
              specs: base.specs,
              highlights: base.highlights,
            })}
اللون: ${dto.colorExterior || '—'}
السعر: ${dto.cashPrice ?? '—'}
أرجع {"badge","headline","summary"} فقط.`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}') as Record<string, unknown>;
    return {
      ...base,
      badge: this.strOrUndef(parsed.badge) ?? base.badge,
      headline: this.strOrUndef(parsed.headline) ?? base.headline,
      summary: this.strOrUndef(parsed.summary) ?? base.summary,
      source: 'oem',
    };
  }

  private strOrUndef(v: unknown): string | undefined {
    if (v == null) return undefined;
    const s = String(v).trim();
    if (!s || s === 'null' || s === 'undefined') return undefined;
    return s;
  }

  private enumOrUndef<T extends string>(v: unknown, allowed: T[]): T | undefined {
    const s = this.strOrUndef(v)?.toLowerCase() as T | undefined;
    if (!s) return undefined;
    return allowed.includes(s) ? s : undefined;
  }
}
