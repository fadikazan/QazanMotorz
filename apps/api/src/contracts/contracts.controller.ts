import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { CreateContractDto, SignContractDto } from './dto/contract.dto';
import { RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('contracts')
@Controller('contracts')
export class ContractsController {
  constructor(private readonly service: ContractsService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('contracts:create')
  create(@Body() dto: CreateContractDto, @Req() req: { user: RequestUser }) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('contracts:read')
  list(@Query('page') page?: number, @Query('status') status?: string) {
    return this.service.list(Number(page) || 1, 20, status);
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('contracts:read')
  get(@Param('id') id: string) {
    return this.service.get(id);
  }

  @Post(':id/sign-otp')
  @ApiBearerAuth()
  @RequirePermissions('contracts:sign')
  requestOtp(@Param('id') id: string) {
    return this.service.requestSignOtp(id);
  }

  @Post(':id/sign')
  @ApiBearerAuth()
  @RequirePermissions('contracts:sign')
  sign(@Param('id') id: string, @Body() dto: SignContractDto, @Req() req: { ip?: string }) {
    return this.service.sign(id, dto.otp, req.ip);
  }

  @Post(':id/archive')
  @ApiBearerAuth()
  @RequirePermissions('contracts:approve')
  archive(@Param('id') id: string) {
    return this.service.archive(id);
  }

  @Post(':id/installment-plan')
  @ApiBearerAuth()
  @RequirePermissions('contracts:approve')
  createPlan(@Param('id') id: string, @Body('months') months: number) {
    return this.service.generateInstallmentPlan(id, months || 48);
  }
}
