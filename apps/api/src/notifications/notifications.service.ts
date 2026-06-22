import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId } from '../common/helpers';

export interface SendNotificationDto {
  channel: 'whatsapp' | 'sms' | 'email' | 'inapp';
  templateKey: string;
  eventType: string;
  userId?: string;
  customerId?: string;
  payload?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async send(dto: SendNotificationDto) {
    const tenantId = await getTenantId(this.prisma);
    const notification = await this.prisma.notification.create({
      data: {
        tenantId,
        userId: dto.userId,
        customerId: dto.customerId,
        channel: dto.channel,
        templateKey: dto.templateKey,
        eventType: dto.eventType,
        payload: dto.payload ?? {},
        status: 'queued',
      },
    });
    // Worker picks up queued notifications
    return notification;
  }

  async list(userId?: string, page = 1) {
    const tenantId = await getTenantId(this.prisma);
    const data = await this.prisma.notification.findMany({
      where: { tenantId, ...(userId && { userId }) },
      orderBy: { createdAt: 'desc' },
      take: 50,
      skip: (page - 1) * 50,
    });
    return { data };
  }

  async processQueue(limit = 10) {
    const pending = await this.prisma.notification.findMany({
      where: { status: 'queued' },
      take: limit,
      orderBy: { createdAt: 'asc' },
    });
    for (const n of pending) {
      // Simulate send — integrate WhatsApp/SMS/Email in production
      console.log(`[notify] ${n.channel} ${n.eventType} → ${n.templateKey}`);
      await this.prisma.notification.update({
        where: { id: n.id },
        data: { status: 'sent', sentAt: new Date() },
      });
    }
    return { processed: pending.length };
  }
}
