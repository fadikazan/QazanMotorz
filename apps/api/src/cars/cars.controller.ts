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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Request } from 'express';
import { CarsService } from './cars.service';
import { CarAiService, CarAiAssistDto } from './car-ai.service';
import {
  CarFiltersDto,
  CreateCarDto,
  CreateMakeDto,
  CreatePriceAlertDto,
  UpdateCarDto,
  UpdateCarStatusDto,
  UpdateMakeDto,
  ReplaceCarImagesDto,
} from './dto/car.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';

const UPLOAD_DIR = join(process.cwd(), 'uploads', 'cars');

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
  // بعض صور الجوال/الماك تصل بدون MIME صحيح أو كـ octet-stream
  if (mime === 'application/octet-stream' || !mime) {
    return /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.originalname || '');
  }
  return /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.originalname || '');
}

@ApiTags('cars')
@Controller('cars')
export class CarsController {
  constructor(
    private readonly carsService: CarsService,
    private readonly carAiService: CarAiService,
  ) {}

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

  @Post('makes')
  @ApiBearerAuth()
  @RequirePermissions('cars:create')
  @ApiOperation({ summary: 'Create car make with optional logo' })
  createMake(@Body() dto: CreateMakeDto) {
    return this.carsService.createMake(dto);
  }

  @Patch('makes/:id')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  @ApiOperation({ summary: 'Update car make name/logo' })
  updateMake(@Param('id') id: string, @Body() dto: UpdateMakeDto) {
    return this.carsService.updateMake(id, dto);
  }

  @Delete('makes/:id')
  @ApiBearerAuth()
  @RequirePermissions('cars:delete')
  @ApiOperation({ summary: 'Delete unused car make' })
  deleteMake(@Param('id') id: string) {
    return this.carsService.deleteMake(id);
  }

  @Post('makes/upload-logo')
  @SkipThrottle()
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({ summary: 'Upload make logo' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'makes');
          if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase() || '.png';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!isAllowedImage(file)) {
          cb(new BadRequestException(`صيغة غير مدعومة: ${file.originalname}`) as never, false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadMakeLogo(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) throw new BadRequestException('لم يتم رفع ملف');
    const base = publicBase(req);
    return { url: `${base}/uploads/makes/${file.filename}` };
  }

  @Post('ai-assist')
  @ApiBearerAuth()
  @RequirePermissions('cars:create')
  @ApiOperation({ summary: 'AI assist: suggest listing fields from make/model/year' })
  aiAssist(@Body() dto: CarAiAssistDto) {
    return this.carAiService.suggest(dto);
  }

  @Post('upload')
  @SkipThrottle()
  @ApiBearerAuth()
  @RequirePermissions('cars:create')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { files: { type: 'array', items: { type: 'string', format: 'binary' } } },
    },
  })
  @ApiOperation({ summary: 'Upload car images' })
  @UseInterceptors(
    FilesInterceptor('files', 40, {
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
      limits: { fileSize: 25 * 1024 * 1024 },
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
      throw new BadRequestException(
        'لم يتم استلام صور. تأكد أن الملفات JPG/PNG وأنك مسجّل الدخول.',
      );
    }
    const base = publicBase(req);
    return {
      files: files.map((f, i) => ({
        url: `${base}/uploads/cars/${f.filename}`,
        originalName: f.originalname,
        isCover: i === 0,
        sortOrder: i,
      })),
    };
  }

  @Post('upload-report')
  @ApiBearerAuth()
  @RequirePermissions('cars:create')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a Carseer report PDF' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadDir();
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, _file, cb) => cb(null, `report-${randomUUID()}.pdf`),
      }),
      limits: { fileSize: 20 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const pdf =
          (file.mimetype || '').toLowerCase() === 'application/pdf' ||
          /\.pdf$/i.test(file.originalname || '');
        if (!pdf) {
          cb(new BadRequestException('التقرير يجب أن يكون PDF') as never, false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadReport(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) throw new BadRequestException('لم يتم رفع ملف');
    return { url: `${publicBase(req)}/uploads/cars/${file.filename}` };
  }

  @Get('admin/:id')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  @ApiOperation({ summary: 'Get car details for admin (includes hidden)' })
  findOneAdmin(@Param('id') id: string) {
    return this.carsService.findOne(id, { forAdmin: true });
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

  @Patch(':id/images')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  @ApiOperation({ summary: 'Replace car gallery images' })
  replaceImages(@Param('id') id: string, @Body() dto: ReplaceCarImagesDto) {
    return this.carsService.replaceImages(id, dto.images ?? []);
  }

  @Public()
  @Post(':id/price-alerts')
  @ApiOperation({ summary: 'Subscribe to a price drop alert (staff notify manually)' })
  subscribePriceAlert(@Param('id') id: string, @Body() dto: CreatePriceAlertDto) {
    return this.carsService.subscribePriceAlert(id, dto.phone, dto.name);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @RequirePermissions('cars:update')
  @ApiOperation({ summary: 'Update car details' })
  update(@Param('id') id: string, @Body() dto: UpdateCarDto) {
    return this.carsService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @RequirePermissions('cars:approve')
  @ApiOperation({ summary: 'Update car status / approve' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateCarStatusDto) {
    return this.carsService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('cars:delete')
  @ApiOperation({ summary: 'Soft-delete a car from inventory' })
  remove(@Param('id') id: string) {
    return this.carsService.remove(id);
  }
}
