import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CrmService } from './crm.service';
import {
  AssignLeadDto,
  CreateCustomerDto,
  CreateInteractionDto,
  CreateLeadDto,
  LeadInboxQueryDto,
  UpdateLeadDto,
  UpdateLeadStageDto,
} from './dto/crm.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('crm')
@Controller()
export class CrmController {
  constructor(private readonly crm: CrmService) {}

  @Get('customers')
  @ApiBearerAuth()
  @RequirePermissions('customers:read')
  listCustomers(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string) {
    return this.crm.listCustomers(Number(page) || 1, Number(limit) || 20, search);
  }

  @Public()
  @Post('customers')
  @ApiOperation({ summary: 'Create customer' })
  createCustomer(@Body() dto: CreateCustomerDto) {
    return this.crm.createCustomer(dto);
  }

  @Get('customers/:id')
  @ApiBearerAuth()
  @RequirePermissions('customers:read')
  getCustomer(@Param('id') id: string) {
    return this.crm.getCustomer(id);
  }

  @Get('leads')
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  listLeads(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('stage') stage?: string,
    @Query('assignedTo') assignedTo?: string,
    @Query('source') source?: string,
    @Query('prospects') prospects?: string,
  ) {
    return this.crm.listLeads(
      Number(page) || 1,
      Number(limit) || 50,
      stage,
      assignedTo,
      source,
      prospects === '1' || prospects === 'true',
    );
  }

  @Get('leads/inbox')
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  @ApiOperation({ summary: 'Website requests inbox' })
  inbox(@Query() query: LeadInboxQueryDto) {
    return this.crm.inbox(query);
  }

  @Get('leads/new-count')
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  newCount() {
    return this.crm.newLeadsCount();
  }

  @Get('leads/kanban')
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  kanban() {
    return this.crm.kanban();
  }

  @Public()
  @Post('leads')
  createLead(@Body() dto: CreateLeadDto) {
    return this.crm.createLead(dto);
  }

  @Patch('leads/:id/stage')
  @ApiBearerAuth()
  @RequirePermissions('leads:update')
  updateStage(@Param('id') id: string, @Body() dto: UpdateLeadStageDto) {
    return this.crm.updateLeadStage(id, dto);
  }

  @Patch('leads/:id')
  @ApiBearerAuth()
  @RequirePermissions('leads:update')
  @ApiOperation({ summary: 'Update prospect lead (interest, car, follow-up)' })
  updateLead(@Param('id') id: string, @Body() dto: UpdateLeadDto) {
    return this.crm.updateLead(id, dto);
  }

  @Post('leads/:id/assign')
  @ApiBearerAuth()
  @RequirePermissions('leads:assign')
  assign(@Param('id') id: string, @Body() dto: AssignLeadDto) {
    return this.crm.assignLead(id, dto);
  }

  @Post('leads/:id/interactions')
  @ApiBearerAuth()
  @RequirePermissions('leads:update')
  addInteraction(
    @Param('id') id: string,
    @Body() dto: CreateInteractionDto,
    @Req() req: { user: RequestUser },
  ) {
    return this.crm.addInteraction(id, dto, req.user?.id);
  }
}
