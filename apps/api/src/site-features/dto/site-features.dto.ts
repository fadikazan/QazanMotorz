import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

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

export class HomeValueItemDto {
  @IsString()
  @MaxLength(80)
  title!: string;

  @IsString()
  @MaxLength(300)
  desc!: string;

  @IsBoolean()
  visible!: boolean;
}

export class UpdateHomeContentDto {
  @IsString()
  @MaxLength(160)
  heroTitle!: string;

  @IsBoolean()
  valuesVisible!: boolean;

  @IsString()
  @MaxLength(60)
  valuesEyebrow!: string;

  @IsString()
  @MaxLength(120)
  valuesTitle!: string;

  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => HomeValueItemDto)
  values!: HomeValueItemDto[];
}
