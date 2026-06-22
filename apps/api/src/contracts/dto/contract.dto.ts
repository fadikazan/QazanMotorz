import { IsEnum, IsNumber, IsOptional, IsUUID } from 'class-validator';
import { ContractType } from '@prisma/client';

export class CreateContractDto {
  @IsEnum(ContractType)
  type!: ContractType;

  @IsOptional()
  @IsUUID()
  customerId?: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsUUID()
  carId?: string;

  @IsOptional()
  @IsUUID()
  financingRequestId?: string;

  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @IsOptional()
  @IsNumber()
  downPayment?: number;
}

export class SignContractDto {
  @IsOptional()
  otp?: string;
}
