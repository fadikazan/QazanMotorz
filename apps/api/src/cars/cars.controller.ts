import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CarsService } from './cars.service';
import { CarFiltersDto, CreateCarDto, UpdateCarStatusDto } from './dto/car.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';

@ApiTags('cars')
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List cars with filters (public inventory)' })
  findAll(@Query() filters: CarFiltersDto) {
    return this.carsService.findAll(filters);
  }

  @Public()
  @Get('search')
  @ApiOperation({ summary: 'Full-text search via Meilisearch' })
  search(@Query('q') q: string) {
    return this.carsService.search(q ?? '');
  }

  @Public()
  @Get('makes')
  @ApiOperation({ summary: 'List makes and models' })
  getMakes() {
    return this.carsService.getMakes();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get car details' })
  findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('cars:create')
  @ApiOperation({ summary: 'Create a new car (pending approval)' })
  create(@Body() dto: CreateCarDto) {
    return this.carsService.create(dto);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @RequirePermissions('cars:approve')
  @ApiOperation({ summary: 'Update car status / approve' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateCarStatusDto) {
    return this.carsService.updateStatus(id, dto.status);
  }
}
