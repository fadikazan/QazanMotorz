import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { IsPhone } from '../../common/phone';
import { Transform, Type } from 'class-transformer';
import { ValuationCondition, ValuationRequestStatus } from '@prisma/client';

export class EstimateValuationDto {
  @IsString()
  @MinLength(1)
  makeName!: string;

  @IsString()
  @MinLength(1)
  modelName!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1990)
  @Max(2100)
  year!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  mileage!: number;

  @IsEnum(ValuationCondition)
  condition!: ValuationCondition;
}

export class CreateValuationRequestDto extends EstimateValuationDto {
  @IsString()
  @MinLength(2)
  fullName!: string;

  @IsPhone()
  phone!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  tradeInCarId?: string;

  @IsOptional()
  @IsString()
  trimName?: string;

  @IsOptional()
  @IsString()
  colorExterior?: string;

  @IsOptional()
  @IsString()
  colorInterior?: string;

  @IsOptional()
  @IsString()
  fuelType?: string;

  @IsOptional()
  @IsString()
  transmission?: string;

  @IsOptional()
  @IsString()
  bodyType?: string;

  @IsOptional()
  @IsString()
  plateNumber?: string;

  @IsOptional()
  @IsString()
  vin?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasAccident?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  keysCount?: number;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(16)
  @IsString({ each: true })
  exteriorImages!: string[];

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(16)
  @IsString({ each: true })
  interiorImages!: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(16)
  @IsString({ each: true })
  inspectionImages?: string[];
}

export class CreateValuationGuideDto {
  @IsString()
  @MinLength(1)
  makeName!: string;

  @IsString()
  @MinLength(1)
  modelName!: string;

  @Type(() => Number)
  @IsInt()
  yearFrom!: number;

  @Type(() => Number)
  @IsInt()
  yearTo!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  marketPrice!: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  active?: boolean;
}

export class UpdateValuationGuideDto {
  @IsOptional()
  @IsString()
  makeName?: string;

  @IsOptional()
  @IsString()
  modelName?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearFrom?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearTo?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  marketPrice?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  active?: boolean;
}

export class UpdateValuationRequestDto {
  @IsOptional()
  @IsEnum(ValuationRequestStatus)
  status?: ValuationRequestStatus;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  finalOffer?: number;

  @IsOptional()
  @IsString()
  adminNotes?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(24)
  @IsString({ each: true })
  inspectionImages?: string[];
}
