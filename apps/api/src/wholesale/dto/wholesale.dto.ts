import { IsArray, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class WholesaleOrderItemDto {
  @IsUUID()
  carId!: string;

  qty!: number;
}

export class CreateWholesaleOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WholesaleOrderItemDto)
  items!: WholesaleOrderItemDto[];

  @IsOptional()
  notes?: string;
}

export class QuoteWholesaleOrderDto {
  discount!: number;
}

export class RegisterDealerDto {
  companyName!: string;
  taxId?: string;
}
