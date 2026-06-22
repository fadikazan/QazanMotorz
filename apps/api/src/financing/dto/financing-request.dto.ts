import { IsInt, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateFinancingRequestDto {
  @IsUUID()
  customerId!: string;

  @IsUUID()
  carId!: string;

  @IsOptional()
  @IsUUID()
  partnerId?: string;

  @IsNumber()
  carValue!: number;

  @IsNumber()
  downPayment!: number;

  @IsInt()
  @Min(6)
  months!: number;

  @IsOptional()
  @IsNumber()
  monthlyIncome?: number;

  @IsOptional()
  @IsString()
  employer?: string;
}

export class UpdateFinancingStatusDto {
  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  decisionNotes?: string;
}
