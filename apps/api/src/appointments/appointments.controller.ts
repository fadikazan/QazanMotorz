import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentStatusDto } from './dto/appointment.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly service: AppointmentsService) {}

  @Public()
  @Post()
  create(@Body() dto: CreateAppointmentDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  list(@Query('page') page?: number, @Query('status') status?: string) {
    return this.service.list(Number(page) || 1, 20, status);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @RequirePermissions('leads:update')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateAppointmentStatusDto) {
    return this.service.updateStatus(id, dto);
  }
}
