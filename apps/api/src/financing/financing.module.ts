import { Module, forwardRef } from '@nestjs/common';
import { FinancingController } from './financing.controller';
import { FinancingService } from './financing.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [forwardRef(() => NotificationsModule)],
  controllers: [FinancingController],
  providers: [FinancingService],
})
export class FinancingModule {}
