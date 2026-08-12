import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { FinancingService } from './financing.service';
import { FinancingQuoteDto } from './dto/financing.dto';
import { CreateFinancingRequestDto, UpdateFinancingStatusDto } from './dto/financing-request.dto';
import { UpsertFinancingPartnerDto } from './dto/partner-admin.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import type { RequestUser } from '../auth/guards/auth.guards';
import {
  partnersLogoFileFilter,
  partnersLogoStorage,
  partnersPublicBase,
} from '../partners/partners-upload.util';

@ApiTags('financing')
@Controller('financing')
export class FinancingController {
  constructor(private readonly financingService: FinancingService) {}

  @Public()
  @Get('partners')
  @ApiOperation({ summary: 'List financing partners' })
  getPartners(@Query('all') all?: string) {
    return this.financingService.getPartners(undefined, { all: all === '1' });
  }

  @Post('partners')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  createPartner(@Body() dto: UpsertFinancingPartnerDto) {
    return this.financingService.createPartner(dto);
  }

  @Patch('partners/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  updatePartner(@Param('id') id: string, @Body() dto: UpsertFinancingPartnerDto) {
    return this.financingService.updatePartner(id, dto);
  }

  @Delete('partners/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  removePartner(@Param('id') id: string) {
    return this.financingService.removePartner(id);
  }

  @Post('upload-logo')
  @SkipThrottle()
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: partnersLogoStorage,
      limits: { fileSize: 8 * 1024 * 1024 },
      fileFilter: partnersLogoFileFilter,
    }),
  )
  uploadLogo(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) throw new BadRequestException('لم يتم استلام ملف اللوقو');
    return { url: `${partnersPublicBase(req)}/uploads/partners/${file.filename}` };
  }

  @Public()
  @Post('quote')
  @ApiOperation({ summary: 'Calculate financing quote' })
  quote(@Body() dto: FinancingQuoteDto) {
    return this.financingService.quote(dto);
  }

  @Public()
  @Post('requests')
  @ApiOperation({ summary: 'Submit financing request' })
  createRequest(@Body() dto: CreateFinancingRequestDto, @Req() req: { user?: RequestUser }) {
    return this.financingService.createRequest(dto, req.user?.id);
  }

  @Get('requests')
  @ApiBearerAuth()
  @RequirePermissions('financing:read')
  listRequests(@Query('page') page?: number, @Query('status') status?: string) {
    return this.financingService.listRequests(Number(page) || 1, 20, status);
  }

  @Get('requests/:id')
  @ApiBearerAuth()
  @RequirePermissions('financing:read')
  getRequest(@Param('id') id: string) {
    return this.financingService.getRequest(id);
  }

  @Patch('requests/:id/status')
  @ApiBearerAuth()
  @RequirePermissions('financing:approve')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateFinancingStatusDto) {
    return this.financingService.updateRequestStatus(id, dto);
  }
}
