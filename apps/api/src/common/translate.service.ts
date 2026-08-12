import { Injectable, Logger } from '@nestjs/common';

/**
 * ترجمة عربية → إنجليزية عبر OpenAI لعرض الموقع حسب اللغة.
 * إن لم يتوفر المفتاح تُعاد القيمة العربية كما هي.
 */
@Injectable()
export class TranslateService {
  private readonly logger = new Logger(TranslateService.name);

  async arToEn(text: string | null | undefined): Promise<string> {
    const src = (text ?? '').trim();
    if (!src) return '';
    // إن النص لاتيني غالباً — لا داعي للترجمة
    if (!/[\u0600-\u06FF]/.test(src)) return src;

    const key = process.env.OPENAI_API_KEY;
    if (!key) return src;

    try {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content:
                'You are a professional translator. Translate Arabic to natural English for a car dealership website. Keep brand names recognizable. Return ONLY the English translation, no quotes or explanation.',
            },
            { role: 'user', content: src },
          ],
        }),
      });
      if (!res.ok) {
        this.logger.warn(`OpenAI translate failed: ${res.status}`);
        return src;
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const out = data.choices?.[0]?.message?.content?.trim();
      return out || src;
    } catch (err) {
      this.logger.warn(`Translate error: ${err instanceof Error ? err.message : err}`);
      return src;
    }
  }

  /** ترجمة عدة حقول دفعة واحدة (أقل تكلفة من نداءات منفصلة) */
  async arToEnMap(
    fields: Record<string, string | null | undefined>,
  ): Promise<Record<string, string>> {
    const entries = Object.entries(fields).filter(([, v]) => (v ?? '').trim());
    if (!entries.length) return {};

    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return Object.fromEntries(entries.map(([k, v]) => [k, (v ?? '').trim()]));
    }

    // نص بدون عربي → نفسه
    const needs: Array<[string, string]> = [];
    const result: Record<string, string> = {};
    for (const [k, v] of entries) {
      const t = (v ?? '').trim();
      if (!/[\u0600-\u06FF]/.test(t)) result[k] = t;
      else needs.push([k, t]);
    }
    if (!needs.length) return result;

    try {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const payload = Object.fromEntries(needs);
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Translate each Arabic string value to natural English for a car dealership site. Keep the same JSON keys. Return JSON only. Preserve brand names.',
            },
            { role: 'user', content: JSON.stringify(payload) },
          ],
        }),
      });
      if (!res.ok) {
        this.logger.warn(`OpenAI batch translate failed: ${res.status}`);
        for (const [k, v] of needs) result[k] = v;
        return result;
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        for (const [k, v] of needs) result[k] = v;
        return result;
      }
      const parsed = JSON.parse(content) as Record<string, unknown>;
      for (const [k, v] of needs) {
        const en = parsed[k];
        result[k] = typeof en === 'string' && en.trim() ? en.trim() : v;
      }
      return result;
    } catch (err) {
      this.logger.warn(`Batch translate error: ${err instanceof Error ? err.message : err}`);
      for (const [k, v] of needs) result[k] = v;
      return result;
    }
  }
}
