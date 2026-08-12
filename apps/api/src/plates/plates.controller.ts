import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import { CreatePlateDto, UpdatePlateDto } from './dto/plates.dto';
import { PlatesService } from './plates.service';

@ApiTags('plates')
@Controller('plates')
export class PlatesController {
  constructor(private readonly platesService: PlatesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Available premium plates for car bundles' })
  list(
    @Query('carPrice') carPrice?: string,
    @Query('all') all?: string,
  ) {
    const price =
      carPrice != null && carPrice !== '' ? Number(carPrice) : undefined;
    return this.platesService.listPublic({
      carPrice: price != null && !Number.isNaN(price) ? price : undefined,
      all: all === '1',
    });
  }

  @Get('admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Admin list of premium plates' })
  listAdmin() {
    return this.platesService.listAdmin();
  }

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Add a new premium plate for sale' })
  create(@Body() dto: CreatePlateDto) {
    return this.platesService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update plate price / discount' })
  update(@Param('id') id: string, @Body() dto: UpdatePlateDto) {
    return this.platesService.update(id, dto);
  }
}
