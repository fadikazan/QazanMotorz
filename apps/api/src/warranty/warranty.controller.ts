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
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import {
  partnersLogoFileFilter,
  partnersLogoStorage,
  partnersPublicBase,
} from '../partners/partners-upload.util';
import { UpsertWarrantyCompanyDto } from './dto/warranty.dto';
import { WarrantyService } from './warranty.service';

@ApiTags('warranty')
@Controller('warranty')
export class WarrantyController {
  constructor(private readonly warrantyService: WarrantyService) {}

  @Public()
  @Get('companies')
  @ApiOperation({ summary: 'List licensed vehicle warranty companies (free cars)' })
  listCompanies(@Query('all') all?: string) {
    return this.warrantyService.listCompanies(undefined, { all: all === '1' });
  }

  @Post('companies')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  create(@Body() dto: UpsertWarrantyCompanyDto) {
    return this.warrantyService.create(dto);
  }

  @Patch('companies/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  update(@Param('id') id: string, @Body() dto: UpsertWarrantyCompanyDto) {
    return this.warrantyService.update(id, dto);
  }

  @Delete('companies/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  remove(@Param('id') id: string) {
    return this.warrantyService.remove(id);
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
}
