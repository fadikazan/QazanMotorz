import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NotificationsService, SendNotificationDto } from './notifications.service';
import { RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @ApiBearerAuth()
  getMine(@Req() req: { user: RequestUser }, @Query('page') page?: number) {
    return this.service.list(req.user.id, Number(page) || 1);
  }

  @Post('send')
  @ApiBearerAuth()
  @RequirePermissions('notifications:send')
  send(@Body() dto: SendNotificationDto) {
    return this.service.send(dto);
  }
}
