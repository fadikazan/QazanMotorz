import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

/**
 * طوابير اختيارية عبر Redis.
 * لا تُنشأ عند REDIS_ENABLED=0 أو غياب REDIS_URL — لتجنب إغراق السجلات عند عدم تشغيل Redis محلياً.
 */
@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private notifications: Queue | null = null;
  private jobs: Queue | null = null;

  constructor(private config: ConfigService) {
    const enabled = (this.config.get<string>('REDIS_ENABLED') ?? '1') !== '0';
    const url = this.config.get<string>('REDIS_URL');
    if (!enabled || !url) {
      this.logger.warn('طوابير Redis معطّلة (REDIS_ENABLED=0 أو REDIS_URL غير مضبوط)');
      return;
    }

    try {
      const parsed = new URL(url);
      const connection = {
        host: parsed.hostname,
        port: Number(parsed.port || 6379),
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        lazyConnect: true,
        retryStrategy: (times: number) => (times > 2 ? null : 500),
      };
      this.notifications = new Queue('notifications', { connection });
      this.jobs = new Queue('jobs', { connection });
    } catch (err) {
      this.logger.warn(`تعذّر تهيئة طوابير Redis: ${(err as Error).message}`);
      this.notifications = null;
      this.jobs = null;
    }
  }

  async enqueueNotification(name: string, data: Record<string, unknown>) {
    if (!this.notifications) return;
    try {
      await this.notifications.add(name, data);
    } catch (err) {
      this.logger.warn(`فشل enqueueNotification(${name}): ${(err as Error).message}`);
    }
  }

  async enqueueJob(name: string, data: Record<string, unknown>) {
    if (!this.jobs) return;
    try {
      await this.jobs.add(name, data);
    } catch (err) {
      this.logger.warn(`فشل enqueueJob(${name}): ${(err as Error).message}`);
    }
  }

  async onModuleDestroy() {
    await this.notifications?.close().catch(() => undefined);
    await this.jobs?.close().catch(() => undefined);
  }
}
