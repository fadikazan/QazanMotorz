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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Request } from 'express';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import { ValuationService } from './valuation.service';
import {
  CreateValuationGuideDto,
  CreateValuationRequestDto,
  EstimateValuationDto,
  UpdateValuationGuideDto,
  UpdateValuationRequestDto,
} from './dto/valuation.dto';

const UPLOAD_DIR = join(process.cwd(), 'uploads', 'valuation');

function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });
}

function publicBase(req: Request): string {
  const configured = process.env.PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/v1\/?$/, '');
  }
  const host = req.get('host') || 'localhost:4000';
  const proto = req.protocol || 'http';
  return `${proto}://${host}`;
}

function isAllowedImage(file: { mimetype?: string; originalname?: string }): boolean {
  const mime = (file.mimetype || '').toLowerCase();
  if (mime.startsWith('image/')) return true;
  const ext = extname(file.originalname || '').toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'].includes(ext);
}

@ApiTags('valuation')
@Controller('valuation')
export class ValuationController {
  constructor(private readonly valuation: ValuationService) {}

  @Public()
  @Post('estimate')
  @ApiOperation({ summary: 'Instant trade-in estimate' })
  estimate(@Body() dto: EstimateValuationDto) {
    return this.valuation.estimate(dto);
  }

  @Public()
  @Post('upload')
  @SkipThrottle()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { files: { type: 'array', items: { type: 'string', format: 'binary' } } },
    },
  })
  @ApiOperation({ summary: 'Upload valuation photos (public)' })
  @UseInterceptors(
    FilesInterceptor('files', 16, {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadDir();
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase() || '.jpg';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 12 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!isAllowedImage(file)) {
          cb(new BadRequestException(`صيغة غير مدعومة: ${file.originalname}`) as never, false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  upload(@UploadedFiles() files: Express.Multer.File[], @Req() req: Request) {
    if (!files?.length) {
      throw new BadRequestException('لم يتم استلام صور. استخدم JPG أو PNG أو WEBP.');
    }
    const base = publicBase(req);
    return {
      files: files.map((f) => ({
        url: `${base}/uploads/valuation/${f.filename}`,
        originalName: f.originalname,
      })),
    };
  }

  @Public()
  @Post('requests')
  @ApiOperation({ summary: 'Submit valuation / trade-in request' })
  createRequest(@Body() dto: CreateValuationRequestDto) {
    return this.valuation.createRequest(dto);
  }

  @Get('requests')
  @ApiBearerAuth()
  @RequirePermissions('leads:read')
  listRequests(@Query('page') page?: string, @Query('status') status?: string) {
    return this.valuation.listRequests(Number(page) || 1, 30, status);
  }

  @Patch('requests/:id')
  @ApiBearerAuth()
  @RequirePermissions('leads:update')
  updateRequest(@Param('id') id: string, @Body() dto: UpdateValuationRequestDto) {
    return this.valuation.updateRequest(id, dto);
  }

  @Get('guides')
  @ApiBearerAuth()
  @RequirePermissions('cars:read')
  listGuides() {
    return this.valuation.listGuides();
  }

  @Post('guides/seed-defaults')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  seedDefaults() {
    return this.valuation.seedDefaultGuides();
  }

  @Post('guides')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  createGuide(@Body() dto: CreateValuationGuideDto) {
    return this.valuation.createGuide(dto);
  }

  @Patch('guides/:id')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  updateGuide(@Param('id') id: string, @Body() dto: UpdateValuationGuideDto) {
    return this.valuation.updateGuide(id, dto);
  }

  @Delete('guides/:id')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  deleteGuide(@Param('id') id: string) {
    return this.valuation.deleteGuide(id);
  }
}
