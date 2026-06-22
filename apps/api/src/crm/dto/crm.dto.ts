import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { CustomerSource, CustomerStatus, LeadStage } from '@prisma/client';

export class CreateCustomerDto {
  @IsString()
  fullName!: string;

  @IsOptional()
  @IsString()
  nationalId?: string;

  @IsOptional()
  @IsString()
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
  expectedValue?: number;
}

export class UpdateLeadStageDto {
  @IsEnum(LeadStage)
  stage!: LeadStage;

  @IsOptional()
  @IsString()
  lostReason?: string;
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
