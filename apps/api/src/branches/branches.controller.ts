import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import {
  partnersLogoFileFilter,
  partnersLogoStorage,
  partnersPublicBase,
} from '../partners/partners-upload.util';

@ApiTags('branches')
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Active showroom branches (public)' })
  listPublic() {
    return this.branchesService.listPublic();
  }

  @Get('admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'List all branches for admin' })
  listAdmin() {
    return this.branchesService.listAdmin();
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
  @ApiOperation({ summary: 'Upload showroom logo' })
  uploadLogo(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) throw new BadRequestException('لم يتم استلام ملف اللوقو');
    return { url: `${partnersPublicBase(req)}/uploads/partners/${file.filename}` };
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Branch details' })
  findOne(@Param('id') id: string) {
    return this.branchesService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Create showroom branch' })
  create(@Body() dto: CreateBranchDto) {
    return this.branchesService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update branch / location' })
  update(@Param('id') id: string, @Body() dto: UpdateBranchDto) {
    return this.branchesService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Deactivate or soft-delete branch' })
  remove(@Param('id') id: string) {
    return this.branchesService.remove(id);
  }
}
