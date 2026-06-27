import { FinancingQuoteDto } from './dto/financing.dto';

export interface PartnerQuoteResult {
  monthlyInstallment: number;
  totalCost: number;
  rate: number;
  fees: number;
}

export async function fetchPartnerQuote(
  apiEndpoint: string,
  dto: FinancingQuoteDto,
): Promise<PartnerQuoteResult | null> {
  try {
    const res = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        carValue: dto.carValue,
        downPayment: dto.downPayment,
        months: dto.months,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<PartnerQuoteResult>;
    if (typeof data.monthlyInstallment !== 'number') return null;
    return {
      monthlyInstallment: data.monthlyInstallment,
      totalCost: data.totalCost ?? dto.carValue,
      rate: data.rate ?? 0.09,
      fees: data.fees ?? 0,
    };
  } catch {
    return null;
  }
}
