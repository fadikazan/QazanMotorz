import { Module } from '@nestjs/common';
import { SiteFeaturesController } from './site-features.controller';
import { SiteFeaturesService } from './site-features.service';

@Module({
  controllers: [SiteFeaturesController],
  providers: [SiteFeaturesService],
  exports: [SiteFeaturesService],
})
export class SiteFeaturesModule {}
