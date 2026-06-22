import { IsInt, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class FinancingQuoteDto {
  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  carValue!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  downPayment!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(6)
  months!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  partnerId?: string;
}
