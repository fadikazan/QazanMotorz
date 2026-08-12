import { Module } from '@nestjs/common';
import { PlatesController } from './plates.controller';
import { PlatesService } from './plates.service';
import { SiteFeaturesModule } from '../site-features/site-features.module';

@Module({
  imports: [SiteFeaturesModule],
  controllers: [PlatesController],
  providers: [PlatesService],
  exports: [PlatesService],
})
export class PlatesModule {}
