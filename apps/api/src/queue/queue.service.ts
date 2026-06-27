import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

@Injectable()
export class QueueService implements OnModuleDestroy {
  private notifications: Queue | null = null;
  private jobs: Queue | null = null;

  constructor(private config: ConfigService) {
    const url = this.config.get<string>('REDIS_URL');
    if (!url) return;
    const parsed = new URL(url);
    const connection = { host: parsed.hostname, port: Number(parsed.port || 6379) };
    this.notifications = new Queue('notifications', { connection });
    this.jobs = new Queue('jobs', { connection });
  }

  async enqueueNotification(name: string, data: Record<string, unknown>) {
    await this.notifications?.add(name, data);
  }

  async enqueueJob(name: string, data: Record<string, unknown>) {
    await this.jobs?.add(name, data);
  }

  async onModuleDestroy() {
    await this.notifications?.close();
    await this.jobs?.close();
  }
}
