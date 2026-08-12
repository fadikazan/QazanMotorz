import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpsertFinancingPartnerDto {
  @IsOptional()
  @IsString()
  slug?: string;

  /** مطلوب عند الإنشاء — اختياري عند PATCH (مثل تبديل الظهور) */
  @IsOptional()
  @IsString()
  nameAr?: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  productAr?: string;

  @IsOptional()
  @IsString()
  productEn?: string;

  @IsOptional()
  @IsString()
  formalNameAr?: string;

  @IsOptional()
  @IsString()
  rateFromLabelAr?: string;

  @IsOptional()
  @IsString()
  rateFromLabelEn?: string;

  @IsOptional()
  @IsString()
  details?: string;

  @IsOptional()
  @IsBoolean()
  isHalal?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minDownPaymentPct?: number;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  availableTerms?: number[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  profitRate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  adminFee?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
