import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpsertInsuranceCompanyDto {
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
  description?: string;

  @IsOptional()
  @IsString()
  detailsThirdParty?: string;

  @IsOptional()
  @IsString()
  detailsComprehensive?: string;

  @IsOptional()
  @IsBoolean()
  isIslamic?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
