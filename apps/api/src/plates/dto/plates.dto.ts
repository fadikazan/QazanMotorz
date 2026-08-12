import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PlateDiscountTypeDto {
  percent = 'percent',
  fixed = 'fixed',
}

export class CreatePlateDto {
  /** مثال: 12-2122 */
  @IsString()
  @MinLength(3)
  @Matches(/^\d{1,2}\s*[-–]?\s*[0-9xX]{2,5}$/, {
    message: 'صيغة الرقم غير صحيحة — استخدم مثل 12-2122 أو 11-1231x',
  })
  number!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsEnum(PlateDiscountTypeDto)
  discountType?: PlateDiscountTypeDto;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountValue?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  noteAr?: string;

  @IsOptional()
  @IsString()
  noteEn?: string;
}

export class UpdatePlateDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsEnum(PlateDiscountTypeDto)
  discountType?: PlateDiscountTypeDto;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountValue?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isSold?: boolean;

  @IsOptional()
  @IsString()
  noteAr?: string;

  @IsOptional()
  @IsString()
  noteEn?: string;
}
