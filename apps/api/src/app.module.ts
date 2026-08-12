import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CarsModule } from './cars/cars.module';
import { HealthModule } from './health/health.module';
import { TenantsModule } from './tenants/tenants.module';
import { BranchesModule } from './branches/branches.module';
import { FinancingModule } from './financing/financing.module';
import { CrmModule } from './crm/crm.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ContractsModule } from './contracts/contracts.module';
import { CollectionsModule } from './collections/collections.module';
import { WholesaleModule } from './wholesale/wholesale.module';
import { ReportsModule } from './reports/reports.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { SearchModule } from './search/search.module';
import { QueueModule } from './queue/queue.module';
import { AuditModule } from './audit/audit.module';
import { AuditInterceptor } from './audit/audit.interceptor';
import { ValuationModule } from './valuation/valuation.module';
import { InsuranceModule } from './insurance/insurance.module';
import { InspectionModule } from './inspection/inspection.module';
import { WarrantyModule } from './warranty/warranty.module';
import { PlatesModule } from './plates/plates.module';
import { SiteFeaturesModule } from './site-features/site-features.module';
import { TranslateModule } from './common/translate.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TranslateModule,
    PrismaModule,
    SearchModule,
    QueueModule,
    AuditModule,
    AuthModule,
    CarsModule,
    HealthModule,
    TenantsModule,
    BranchesModule,
    FinancingModule,
    CrmModule,
    AppointmentsModule,
    ContractsModule,
    CollectionsModule,
    WholesaleModule,
    ReportsModule,
    NotificationsModule,
    DashboardModule,
    ValuationModule,
    InsuranceModule,
    InspectionModule,
    WarrantyModule,
    PlatesModule,
    SiteFeaturesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
