import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { WholesaleService } from './wholesale.service';
import { CreateWholesaleOrderDto, QuoteWholesaleOrderDto, RegisterDealerDto } from './dto/wholesale.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';

@ApiTags('wholesale')
@Controller('wholesale')
export class WholesaleController {
  constructor(private readonly service: WholesaleService) {}

  @Public()
  @Get('catalog')
  catalog(@Query('tier') tier?: string) {
    return this.service.catalog(tier ?? 'standard');
  }

  @Get('price-lists')
  @ApiBearerAuth()
  @RequirePermissions('wholesale:read')
  priceLists() {
    return this.service.listPriceLists();
  }

  @Post('dealers/register')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register as wholesale dealer' })
  registerDealer(@Body() dto: RegisterDealerDto, @Req() req: { user: RequestUser }) {
    return this.service.registerDealer(dto, req.user.id);
  }

  @Get('orders')
  @ApiBearerAuth()
  @RequirePermissions('wholesale:read')
  listOrders(@Query('page') page?: number) {
    return this.service.listOrders(Number(page) || 1);
  }

  @Post('orders')
  @ApiBearerAuth()
  @RequirePermissions('wholesale:create')
  createOrder(@Body() dto: CreateWholesaleOrderDto, @Req() req: { user: RequestUser }) {
    return this.service.createOrder(dto, req.user.id);
  }

  @Patch('orders/:id/quote')
  @ApiBearerAuth()
  @RequirePermissions('wholesale:read')
  quote(@Param('id') id: string, @Body() dto: QuoteWholesaleOrderDto) {
    return this.service.quoteOrder(id, dto);
  }
}
