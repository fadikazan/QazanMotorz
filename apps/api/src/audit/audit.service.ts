import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string | null): value is string {
  return Boolean(value && UUID_RE.test(value));
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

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
    try {
      const entityId = isUuid(params.entityId) ? params.entityId : undefined;
      const after = {
        ...(params.metadata ?? {}),
        ...(!entityId && params.entityId ? { entityKey: params.entityId } : {}),
      };
      await this.prisma.auditLog.create({
        data: {
          tenantId: params.tenantId,
          actorUserId: isUuid(params.userId) ? params.userId : undefined,
          action: params.action,
          entityType: params.entityType,
          entityId,
          after: after as object,
          ip: params.ip,
        },
      });
    } catch (err) {
      // لا يُسقط الطلب عند فشل التدقيق (مثلاً معرّفات غير UUID مثل plt-…)
      this.logger.warn(
        `فشل تسجيل التدقيق: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}
