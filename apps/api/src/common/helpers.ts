import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const DEFAULT_TENANT_SLUG = 'qazan-amman';

export async function getTenantId(prisma: PrismaService, slug = DEFAULT_TENANT_SLUG) {
  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) throw new NotFoundException('Tenant not found');
  return tenant.id;
}

export async function getTenant(prisma: PrismaService, slug = DEFAULT_TENANT_SLUG) {
  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) throw new NotFoundException('Tenant not found');
  return tenant;
}

export function paginate(page = 1, limit = 20) {
  const p = Math.max(1, page);
  const l = Math.min(100, Math.max(1, limit));
  return { skip: (p - 1) * l, take: l, page: p, limit: l };
}

export function paginatedMeta(total: number, page: number, limit: number) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) || 1 };
}
