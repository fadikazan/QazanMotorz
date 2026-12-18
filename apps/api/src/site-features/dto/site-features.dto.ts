import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class UpdateSiteActionFeaturesDto {
  @IsOptional()
  @IsBoolean()
  booking?: boolean;

  @IsOptional()
  @IsBoolean()
  catalogPdf?: boolean;

  @IsOptional()
  @IsBoolean()
  deposit?: boolean;

  @IsOptional()
  @IsBoolean()
  financing?: boolean;
}

export class UpdateCatalogVisibilityDto {
  @IsOptional()
  @IsBoolean()
  cars?: boolean;

  @IsOptional()
  @IsBoolean()
  plates?: boolean;

  @IsOptional()
  @IsBoolean()
  showrooms?: boolean;

  @IsOptional()
  @IsBoolean()
  financing?: boolean;

  @IsOptional()
  @IsBoolean()
  valuation?: boolean;

  @IsOptional()
  @IsBoolean()
  charging?: boolean;

  @IsOptional()
  @IsBoolean()
  wholesale?: boolean;

  @IsOptional()
  @IsBoolean()
  sell?: boolean;

  @IsOptional()
  @IsBoolean()
  homeInfo?: boolean;
}

/** سيارة صورة الواجهة الرئيسية — null للاختيار التلقائي */
export class UpdateHomeHeroDto {
  @IsOptional()
  @IsUUID()
  carId?: string | null;
}
