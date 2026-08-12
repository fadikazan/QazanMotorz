import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../auth/guards/auth.guards';

@ApiTags('tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get('current')
  async current(): Promise<Record<string, unknown> | null> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: 'qazan-amman' },
      include: { branches: { where: { isActive: true } } },
    });
    if (!tenant) return null;
    return {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      country: tenant.country,
      currency: tenant.currency,
      localeDefault: tenant.localeDefault,
      branches: tenant.branches.map((b) => ({
        id: b.id,
        name: b.name,
        address: b.address,
        city: b.city,
        locationLabel: b.locationLabel,
        phone: b.phone,
        workingHours: b.workingHours,
        description: b.description,
        lat: b.lat != null ? Number(b.lat) : null,
        lng: b.lng != null ? Number(b.lng) : null,
        mapUrl: b.mapUrl,
        isActive: b.isActive,
      })),
    };
  }
}
