import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId } from '../common/helpers';
import { QueueService } from '../queue/queue.service';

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
  constructor(
    private prisma: PrismaService,
    private queue: QueueService,
    private config: ConfigService,
  ) {}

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
        payload: (dto.payload ?? {}) as object,
        status: 'queued',
      },
    });
    await this.queue.enqueueNotification(dto.eventType, {
      notificationId: notification.id,
      channel: dto.channel,
      ...dto.payload,
    });
    return notification;
  }

  async list(userId?: string, page = 1) {
    const tenantId = await getTenantId(this.prisma);
    const data = await this.prisma.notification.findMany({
      where: { tenantId, ...(userId && { OR: [{ userId }, { userId: null }] }) },
      orderBy: { createdAt: 'desc' },
      take: 50,
      skip: (page - 1) * 50,
    });
    return { data };
  }

  dispatchChannel(channel: string, payload: Record<string, unknown>) {
    switch (channel) {
      case 'email':
        if (this.config.get('RESEND_API_KEY')) {
          console.log(`[email] → ${JSON.stringify(payload)}`);
        }
        break;
      case 'sms':
      case 'whatsapp':
        if (this.config.get('TWILIO_ACCOUNT_SID')) {
          console.log(`[${channel}] → ${JSON.stringify(payload)}`);
        }
        break;
      default:
        console.log(`[${channel}] → ${JSON.stringify(payload)}`);
    }
  }

  async processQueue(limit = 10) {
    const pending = await this.prisma.notification.findMany({
      where: { status: 'queued' },
      take: limit,
      orderBy: { createdAt: 'asc' },
    });
    for (const n of pending) {
      this.dispatchChannel(n.channel, (n.payload as Record<string, unknown>) ?? {});
      await this.prisma.notification.update({
        where: { id: n.id },
        data: { status: 'sent', sentAt: new Date() },
      });
    }
    return { processed: pending.length };
  }
}
