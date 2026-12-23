import { randomInt } from 'node:crypto';
import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { Public } from '../auth/guards/auth.guards';
import { PrismaService } from '../prisma/prisma.service';
import { SiteFeaturesService } from '../site-features/site-features.service';

export class CreateGarageDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ArrayUnique()
  @IsUUID('all', { each: true })
  ids!: string[];
}

const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function newCode() {
  return Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('');
}

@Controller('garages')
export class SharedGaragesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly features: SiteFeaturesService,
  ) {}

  @Public()
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async create(@Body() body: CreateGarageDto): Promise<{ code: string }> {
    const ids = body.ids.map(id => id.toLowerCase());
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: 'qazan-amman' }, select: { id: true } });
    if (!tenant || !(await this.features.getCatalogVisibility(tenant.id)).cars) {
      throw new NotFoundException('Catalog unavailable');
    }
    const count = await this.prisma.car.count({
      where: { tenantId: tenant.id, id: { in: ids }, deletedAt: null, status: { in: ['available', 'reserved', 'sold'] } },
    });
    if (count !== ids.length) throw new BadRequestException('Some listings are unavailable');

    // Preserve order, reuse identical selections and never overwrite an existing link.
    const selection = ids.join(',');
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.prisma.sharedGarage.upsert({
          where: { selection },
          create: { code: newCode(), selection },
          update: {},
          select: { code: true },
        });
      } catch (err) {
        if ((err as { code?: string }).code !== 'P2002' || attempt === 2) throw err;
      }
    }
    throw new Error('Could not create garage');
  }

  @Public()
  @Get(':code')
  async resolve(@Param('code') code: string): Promise<{ ids: string[] }> {
    if (!/^[A-Za-z0-9]{10}$/.test(code)) throw new NotFoundException();
    const garage = await this.prisma.sharedGarage.findUnique({ where: { code } });
    if (!garage) throw new NotFoundException();
    return { ids: garage.selection.split(',') };
  }
}
