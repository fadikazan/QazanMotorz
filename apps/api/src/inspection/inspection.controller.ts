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
import { UpsertInspectionProviderDto } from './dto/inspection.dto';
import { InspectionService } from './inspection.service';

@ApiTags('inspection')
@Controller('inspection')
export class InspectionController {
  constructor(private readonly inspectionService: InspectionService) {}

  @Public()
  @Get('providers')
  @ApiOperation({ summary: 'List car inspection providers' })
  listProviders(@Query('all') all?: string) {
    return this.inspectionService.listProviders(undefined, { all: all === '1' });
  }

  @Post('providers')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  create(@Body() dto: UpsertInspectionProviderDto) {
    return this.inspectionService.create(dto);
  }

  @Patch('providers/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  update(@Param('id') id: string, @Body() dto: UpsertInspectionProviderDto) {
    return this.inspectionService.update(id, dto);
  }

  @Delete('providers/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  remove(@Param('id') id: string) {
    return this.inspectionService.remove(id);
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
