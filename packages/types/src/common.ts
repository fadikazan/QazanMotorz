export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
  details?: Array<{ field: string; rule: string }>;
  traceId?: string;
}

export type CountryCode = 'JO' | 'EG' | 'SY' | 'IQ';
export type CurrencyCode = 'JOD' | 'EGP' | 'SYP' | 'IQD';
export type LocaleCode = 'ar' | 'en';
