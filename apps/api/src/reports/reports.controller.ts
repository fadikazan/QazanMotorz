import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { RequirePermissions } from '../auth/guards/auth.guards';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get(':key')
  @ApiBearerAuth()
  @RequirePermissions('reports:read')
  get(@Param('key') key: string) {
    return this.service.getReport(key);
  }
}
