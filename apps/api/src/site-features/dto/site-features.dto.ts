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
}

/** سيارة صورة الواجهة الرئيسية — null للاختيار التلقائي */
export class UpdateHomeHeroDto {
  @IsOptional()
  @IsUUID()
  carId?: string | null;
}
