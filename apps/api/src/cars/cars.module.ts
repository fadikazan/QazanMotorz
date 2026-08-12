import { Module } from '@nestjs/common';
import { CarsController } from './cars.controller';
import { CarsService } from './cars.service';
import { CarAiService } from './car-ai.service';
import { SearchModule } from '../search/search.module';
import { SiteFeaturesModule } from '../site-features/site-features.module';

@Module({
  imports: [SearchModule, SiteFeaturesModule],
  controllers: [CarsController],
  providers: [CarsService, CarAiService],
  exports: [CarsService],
})
export class CarsModule {}
