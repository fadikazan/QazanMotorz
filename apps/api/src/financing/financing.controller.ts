import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FinancingService } from './financing.service';
import { FinancingQuoteDto } from './dto/financing.dto';
import { CreateFinancingRequestDto, UpdateFinancingStatusDto } from './dto/financing-request.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('financing')
@Controller('financing')
export class FinancingController {
  constructor(private readonly financingService: FinancingService) {}

  @Public()
  @Get('partners')
  @ApiOperation({ summary: 'List financing partners' })
  getPartners() {
    return this.financingService.getPartners();
  }

  @Public()
  @Post('quote')
  @ApiOperation({ summary: 'Calculate financing quote' })
  quote(@Body() dto: FinancingQuoteDto) {
    return this.financingService.quote(dto);
  }

  @Public()
  @Post('requests')
  @ApiOperation({ summary: 'Submit financing request' })
  createRequest(@Body() dto: CreateFinancingRequestDto, @Req() req: { user?: RequestUser }) {
    return this.financingService.createRequest(dto, req.user?.id);
  }

  @Get('requests')
  @ApiBearerAuth()
  @RequirePermissions('financing:read')
  listRequests(@Query('page') page?: number, @Query('status') status?: string) {
    return this.financingService.listRequests(Number(page) || 1, 20, status);
  }

  @Get('requests/:id')
  @ApiBearerAuth()
  @RequirePermissions('financing:read')
  getRequest(@Param('id') id: string) {
    return this.financingService.getRequest(id);
  }

  @Patch('requests/:id/status')
  @ApiBearerAuth()
  @RequirePermissions('financing:approve')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateFinancingStatusDto) {
    return this.financingService.updateRequestStatus(id, dto);
  }
}
