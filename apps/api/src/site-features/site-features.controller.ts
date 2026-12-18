import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public, RequirePermissions } from '../auth/guards/auth.guards';
import {
  UpdateCatalogVisibilityDto,
  UpdateHomeContentDto,
  UpdateHomeHeroDto,
  UpdateSiteActionFeaturesDto,
} from './dto/site-features.dto';
import { SiteFeaturesService } from './site-features.service';

@ApiTags('site-features')
@Controller('site-features')
export class SiteFeaturesController {
  constructor(private readonly siteFeatures: SiteFeaturesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Public CTA visibility flags for car pages' })
  getPublic() {
    return this.siteFeatures.getPublic();
  }

  @Public()
  @Get('catalog')
  @ApiOperation({ summary: 'Public catalog section visibility (cars / plates)' })
  getCatalogVisibility() {
    return this.siteFeatures.getCatalogVisibility();
  }

  @Public()
  @Get('hero')
  @ApiOperation({ summary: 'Car shown as the homepage hero image (null = automatic)' })
  getHomeHero() {
    return this.siteFeatures.getHomeHero();
  }

  @Public()
  @Get('home-content')
  @ApiOperation({ summary: 'Editable homepage texts (empty = site default)' })
  getHomeContent() {
    return this.siteFeatures.getHomeContent();
  }

  @Patch('home-content/admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update homepage texts and «وعد قازان» cards' })
  updateHomeContent(@Body() dto: UpdateHomeContentDto) {
    return this.siteFeatures.updateHomeContent(dto);
  }

  @Patch('hero/admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Choose the homepage hero car' })
  updateHomeHero(@Body() dto: UpdateHomeHeroDto) {
    return this.siteFeatures.updateHomeHero(dto);
  }

  @Get('admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Admin CTA visibility flags' })
  getAdmin() {
    return this.siteFeatures.getAdmin();
  }

  @Patch('admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update CTA visibility flags' })
  update(@Body() dto: UpdateSiteActionFeaturesDto) {
    return this.siteFeatures.update(dto);
  }

  @Get('catalog/admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Admin catalog section visibility' })
  getCatalogVisibilityAdmin() {
    return this.siteFeatures.getCatalogVisibility();
  }

  @Patch('catalog/admin')
  @ApiBearerAuth()
  @RequirePermissions('settings:manage')
  @ApiOperation({ summary: 'Update catalog section visibility' })
  updateCatalogVisibility(@Body() dto: UpdateCatalogVisibilityDto) {
    return this.siteFeatures.updateCatalogVisibility(dto);
  }
}
