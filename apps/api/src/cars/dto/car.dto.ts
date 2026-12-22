import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsIn,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { CarStatus, FuelType, TransmissionType, BodyType, CustomsStatus } from '@qazan/db';
import { IsPhone } from '../../common/phone';

export const INSURANCE_TYPES = ['comprehensive', 'compulsory', 'none'];
export const SHOWROOM_SERVICES = ['free', 'pro'];

export class CarInsurancePriceInputDto {
  @IsUUID()
  companyId!: string;

  /** توافق خلفي */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  thirdPartyPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  comprehensivePrice?: number;
}

export class CarInspectionPriceInputDto {
  @IsUUID()
  providerId!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price!: number;
}

export class CarWarrantyPriceInputDto {
  @IsUUID()
  companyId!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price!: number;
}

export class CarFiltersDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  make?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearMax?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  priceMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  priceMax?: number;

  @ApiPropertyOptional({ enum: FuelType })
  @IsOptional()
  @IsEnum(FuelType)
  fuel?: FuelType;

  @ApiPropertyOptional({ enum: TransmissionType })
  @IsOptional()
  @IsEnum(TransmissionType)
  transmission?: TransmissionType;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  mileageMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  mileageMax?: number;

  @ApiPropertyOptional({ enum: BodyType })
  @IsOptional()
  @IsEnum(BodyType)
  bodyType?: BodyType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  origin?: string;

  @ApiPropertyOptional({ enum: ['yes', 'no'] })
  @IsOptional()
  @IsIn(['yes', 'no'])
  licensed?: 'yes' | 'no';

  @ApiPropertyOptional({ enum: CustomsStatus })
  @IsOptional()
  @IsEnum(CustomsStatus)
  customs?: CustomsStatus;

  @ApiPropertyOptional({ enum: INSURANCE_TYPES })
  @IsOptional()
  @IsIn(INSURANCE_TYPES)
  insurance?: string;

  @ApiPropertyOptional({ enum: ['finance'] })
  @IsOptional()
  @IsIn(['finance'])
  payment?: 'finance';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  /** قائمة الأدمن — تتخطى إخفاء القسم ككل على الموقع */
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  forAdmin?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  /** فلترة السيارات المرتبطة بباقة رقم مميز */
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bundlePlateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  bundleActive?: boolean;
}

export class CarImageInputDto {
  @IsString()
  url!: string;

  @IsOptional()
  @IsBoolean()
  isCover?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sortOrder?: number;

  /** لون الصورة — يربط المعرض بلون متاح من availableColors */
  @IsOptional()
  @IsString()
  colorName?: string | null;
}

/** تقرير Carseer + الترخيص + مواصفات إضافية — null يمسح الحقل */
export class CarExtrasDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  carseerReportUrl?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  carseerOwners?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  carseerAccidents?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  transferFee?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  licenseFee?: number | null;

  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'مرخّصة لغاية بصيغة سنة-شهر (YYYY-MM)' })
  licensedUntil?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  origin?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(20000)
  engineCc?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(16)
  cylinders?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3000)
  horsepower?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(500)
  batteryKwh?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3000)
  rangeKm?: number | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarImportantDetailDto)
  importantDetails?: CarImportantDetailDto[];

  @IsOptional()
  @IsBoolean()
  priceIncludesTax?: boolean | null;

  @IsOptional()
  @IsBoolean()
  priceIncludesTransfer?: boolean | null;

  @IsOptional()
  @IsIn(INSURANCE_TYPES)
  insuranceType?: string | null;

  /** خدمة سيارة المعرض الشريك — null لسيارات قازان */
  @IsOptional()
  @IsIn(SHOWROOM_SERVICES)
  showroomService?: string | null;
}

export class CreatePriceAlertDto {
  @IsPhone()
  phone!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}

export class CarImportantDetailDto {
  @IsString()
  url!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  caption?: string;
}

export class CreateCarDto extends CarExtrasDto {
  @IsUUID()
  branchId!: string;

  @IsUUID()
  makeId!: string;

  @IsUUID()
  modelId!: string;

  @IsOptional()
  @IsUUID()
  trimId?: string;

  /** اسم الفئة — يُنشأ تلقائياً إن لم يوجد */
  @IsOptional()
  @IsString()
  trimName?: string;

  @IsInt()
  @Min(1990)
  year!: number;

  @IsOptional()
  @IsString()
  vin?: string;

  @IsOptional()
  @IsString()
  plateNumber?: string;

  @IsOptional()
  @IsString()
  colorExterior?: string;

  @IsOptional()
  @IsString()
  colorInterior?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  availableColors?: string[];

  /** لون المقصورة لكل لون هيكل */
  @IsOptional()
  @IsObject()
  interiorByExterior?: Record<string, string>;

  /**
   * عند تعدد الألوان: أنشئ إعلاناً مستقلاً لكل لون ضمن نفس المجموعة.
   * الافتراضي true إذا وُجد أكثر من لون.
   */
  @IsOptional()
  @IsBoolean()
  splitByColor?: boolean;

  @IsEnum(FuelType)
  fuelType!: FuelType;

  @IsEnum(TransmissionType)
  transmission!: TransmissionType;

  @IsOptional()
  @IsString()
  engine?: string;

  @IsOptional()
  @IsString()
  wheelSize?: string;

  @IsInt()
  @Min(0)
  mileage!: number;

  @IsOptional()
  @IsBoolean()
  zeroKm?: boolean;

  @IsOptional()
  @IsEnum(BodyType)
  bodyType?: BodyType;

  @IsNumber()
  cashPrice!: number;

  @IsOptional()
  @IsNumber()
  purchasePrice?: number;

  @IsOptional()
  @IsNumber()
  monthlyInstallment?: number;

  @IsOptional()
  @IsNumber()
  downPayment?: number;

  @IsOptional()
  @IsInt()
  financingMonths?: number;

  @IsOptional()
  @IsString()
  warranty?: string;

  @IsOptional()
  @IsString()
  badge?: string;

  @IsOptional()
  @IsString()
  headline?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats?: number;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsString()
  publicNotes?: string;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsBoolean()
  isWholesale?: boolean;

  /** نشر مباشرة على الموقع */
  @IsOptional()
  @IsBoolean()
  publish?: boolean;

  @IsOptional()
  @IsBoolean()
  bundleActive?: boolean;

  @IsOptional()
  @IsString()
  bundlePlateId?: string;

  @IsOptional()
  @IsString()
  bundlePlateNumber?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bundlePlatePrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bundlePrice?: number;

  /** حرة أو مجمركة — التأمين يظهر للحرة فقط */
  @IsOptional()
  @IsEnum(CustomsStatus)
  customsStatus?: CustomsStatus;

  /** أسعار التأمين المعتمدة لهذه السيارة (لكل شركة) */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarInsurancePriceInputDto)
  insurancePrices?: CarInsurancePriceInputDto[];

  /** أسعار الفحص (أوتوسكور / الشريف) — لجميع السيارات */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarInspectionPriceInputDto)
  inspectionPrices?: CarInspectionPriceInputDto[];

  /** أسعار الكفالة (أوتو هب، …) — للسيارات الحرة فقط */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarWarrantyPriceInputDto)
  warrantyPrices?: CarWarrantyPriceInputDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarImageInputDto)
  images?: CarImageInputDto[];
}

export class UpdateCarStatusDto {
  @IsEnum(CarStatus)
  status!: CarStatus;
}

export class UpdateCarDto extends CarExtrasDto {
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsUUID()
  makeId?: string;

  @IsOptional()
  @IsUUID()
  modelId?: string;

  @IsOptional()
  @IsUUID()
  trimId?: string;

  @IsOptional()
  @IsString()
  trimName?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1990)
  year?: number;

  @IsOptional()
  @IsString()
  vin?: string;

  @IsOptional()
  @IsString()
  plateNumber?: string;

  @IsOptional()
  @IsString()
  colorExterior?: string;

  @IsOptional()
  @IsString()
  colorInterior?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  availableColors?: string[];

  @IsOptional()
  @IsObject()
  interiorByExterior?: Record<string, string>;

  @IsOptional()
  @IsEnum(FuelType)
  fuelType?: FuelType;

  @IsOptional()
  @IsEnum(TransmissionType)
  transmission?: TransmissionType;

  @IsOptional()
  @IsString()
  engine?: string;

  @IsOptional()
  @IsString()
  wheelSize?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mileage?: number;

  @IsOptional()
  @IsBoolean()
  zeroKm?: boolean;

  @IsOptional()
  @IsEnum(BodyType)
  bodyType?: BodyType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  cashPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  purchasePrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  monthlyInstallment?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  downPayment?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  financingMonths?: number;

  @IsOptional()
  @IsString()
  warranty?: string;

  @IsOptional()
  @IsString()
  badge?: string;

  @IsOptional()
  @IsString()
  headline?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  specs?: Array<{ label: string; value: string; labelEn?: string; valueEn?: string }>;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats?: number;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsString()
  publicNotes?: string;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsBoolean()
  isWholesale?: boolean;

  @IsOptional()
  @IsBoolean()
  publish?: boolean;

  @IsOptional()
  @IsBoolean()
  bundleActive?: boolean;

  @IsOptional()
  @IsString()
  bundlePlateId?: string | null;

  @IsOptional()
  @IsString()
  bundlePlateNumber?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bundlePlatePrice?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bundlePrice?: number | null;

  @IsOptional()
  @IsEnum(CustomsStatus)
  customsStatus?: CustomsStatus;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarInsurancePriceInputDto)
  insurancePrices?: CarInsurancePriceInputDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarInspectionPriceInputDto)
  inspectionPrices?: CarInspectionPriceInputDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarWarrantyPriceInputDto)
  warrantyPrices?: CarWarrantyPriceInputDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarImageInputDto)
  images?: CarImageInputDto[];
}

export class ReplaceCarImagesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CarImageInputDto)
  images!: CarImageInputDto[];
}

export class CreateMakeDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  logo?: string;
}

export class UpdateMakeDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  logo?: string | null;
}
