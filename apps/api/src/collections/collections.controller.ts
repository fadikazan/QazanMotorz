import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CollectionsService } from './collections.service';
import { RecordPaymentDto } from './dto/collection.dto';
import { RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('collections')
@Controller()
export class CollectionsController {
  constructor(private readonly service: CollectionsService) {}

  @Get('installments')
  @ApiBearerAuth()
  @RequirePermissions('payments:read')
  listInstallments(@Query('status') status?: string, @Query('page') page?: number) {
    return this.service.listInstallments(status, Number(page) || 1);
  }

  @Get('installments/overdue')
  @ApiBearerAuth()
  @RequirePermissions('payments:read')
  overdue() {
    return this.service.listOverdue();
  }

  @Post('installments/payments')
  @ApiBearerAuth()
  @RequirePermissions('payments:create')
  recordPayment(@Body() dto: RecordPaymentDto, @Req() req: { user: RequestUser }) {
    return this.service.recordPayment(dto, req.user.id);
  }

  @Get('collections/summary')
  @ApiBearerAuth()
  @RequirePermissions('payments:read')
  summary() {
    return this.service.summary();
  }
}
