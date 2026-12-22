import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID()
  carId!: string;

  @IsUUID()
  customerId!: string;

  /** بدونه يُؤخذ فرع السيارة نفسها */
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsDateString()
  scheduledAt!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateAppointmentStatusDto {
  @IsString()
  status!: string;
}
