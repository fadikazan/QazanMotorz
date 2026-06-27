import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditService } from './audit.service';
import type { RequestUser } from '../auth/guards/auth.guards';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private audit: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{
      method: string;
      url: string;
      user?: RequestUser;
      ip?: string;
      body?: Record<string, unknown>;
    }>();
    const method = req.method;
    if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      return next.handle();
    }
    return next.handle().pipe(
      tap(async (body) => {
        const user = req.user;
        const entityId =
          (body as { id?: string })?.id ??
          (req.url.match(/\/([0-9a-f-]{36})/i)?.[1] ?? undefined);
        await this.audit.log({
          tenantId: user?.tenantId,
          userId: user?.id,
          action: `${method} ${req.url.split('?')[0]}`,
          entityType: req.url.split('/')[2] ?? 'unknown',
          entityId,
          metadata: { body: req.body },
          ip: req.ip,
        });
      }),
    );
  }
}
