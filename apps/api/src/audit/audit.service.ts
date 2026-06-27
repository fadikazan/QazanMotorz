import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(params: {
    tenantId?: string | null;
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
    ip?: string;
  }) {
    if (!params.tenantId) return;
    await this.prisma.auditLog.create({
      data: {
        tenantId: params.tenantId,
        actorUserId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        after: (params.metadata ?? {}) as object,
        ip: params.ip,
      },
    });
  }
}
