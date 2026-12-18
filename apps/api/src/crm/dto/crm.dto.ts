import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { CustomerSource, InterestLevel, LeadStage } from '@prisma/client';
import { IsPhone } from '../../common/phone';
import { LEAD_REQUEST_TYPES } from '../request-types';

export class CreateCustomerDto {
  @IsString()
  fullName!: string;

  @IsOptional()
  @IsString()
  nationalId?: string;

  @IsOptional()
  @IsPhone()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEnum(CustomerSource)
  source?: CustomerSource;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateLeadDto {
  @IsUUID()
  customerId!: string;

  @IsOptional()
  @IsUUID()
  carId?: string;

  @IsOptional()
  @IsEnum(CustomerSource)
  source?: CustomerSource;

  @IsOptional()
  @IsIn(Object.keys(LEAD_REQUEST_TYPES))
  requestType?: string;

  @IsOptional()
  @IsEnum(InterestLevel)
  interestLevel?: InterestLevel;

  @IsOptional()
  @IsString()
  interestNote?: string;

  @IsOptional()
  @IsDateString()
  nextFollowupAt?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  expectedValue?: number;
}

export class UpdateLeadStageDto {
  @IsEnum(LeadStage)
  stage!: LeadStage;

  @IsOptional()
  @IsString()
  lostReason?: string;
}

export class UpdateLeadDto {
  @IsOptional()
  @IsEnum(LeadStage)
  stage?: LeadStage;

  @IsOptional()
  @IsString()
  carId?: string;

  @IsOptional()
  @IsEnum(InterestLevel)
  interestLevel?: InterestLevel;

  @IsOptional()
  @IsString()
  interestNote?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? null : value))
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsDateString()
  nextFollowupAt?: string | null;

  @IsOptional()
  @IsString()
  lostReason?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  expectedValue?: number;
}

export class CreateInteractionDto {
  @IsString()
  type!: string;

  @IsOptional()
  @IsString()
  direction?: string;

  @IsString()
  summary!: string;

  @IsOptional()
  @IsString()
  outcome?: string;
}

export class AssignLeadDto {
  @IsUUID()
  userId!: string;
}

export class LeadInboxQueryDto {
  @IsOptional()
  @IsIn(Object.keys(LEAD_REQUEST_TYPES))
  type?: string;

  @IsOptional()
  @IsIn(['new', 'active', 'closed', 'all'])
  status?: 'new' | 'active' | 'closed' | 'all';

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;
}
