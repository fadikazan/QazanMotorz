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
import { UpsertInsuranceCompanyDto } from './dto/insurance.dto';
import { InsuranceService } from './insurance.service';

@ApiTags('insurance')
@Controller('insurance')
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Public()
  @Get('companies')
  @ApiOperation({ summary: 'List approved Islamic insurance companies' })
  listCompanies(@Query('all') all?: string) {
    return this.insuranceService.listCompanies(undefined, { all: all === '1' });
  }

  @Post('companies')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Create insurance company' })
  create(@Body() dto: UpsertInsuranceCompanyDto) {
    return this.insuranceService.create(dto);
  }

  @Patch('companies/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update insurance company' })
  update(@Param('id') id: string, @Body() dto: UpsertInsuranceCompanyDto) {
    return this.insuranceService.update(id, dto);
  }

  @Delete('companies/:id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Deactivate insurance company' })
  remove(@Param('id') id: string) {
    return this.insuranceService.remove(id);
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
