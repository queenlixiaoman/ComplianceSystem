import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

// Common modules
import { PrismaModule } from './common/prisma/prisma.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

// Feature modules
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CompanyModule } from './modules/company/company.module';
import { StoreModule } from './modules/store/store.module';
import { TemplateModule } from './modules/template/template.module';
import { InspectionModule } from './modules/inspection/inspection.module';
import { WarningModule } from './modules/warning/warning.module';
import { RecordModule } from './modules/record/record.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';
import { CommonModule } from './modules/common/common.module';
import { IndustryModule } from './modules/industry/industry.module';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // 数据库
    PrismaModule,
    // 功能模块
    AuthModule,
    UserModule,
    CompanyModule,
    StoreModule,
    TemplateModule,
    InspectionModule,
    WarningModule,
    RecordModule,
    DashboardModule,
    SubscriptionModule,
    CommonModule,
    IndustryModule,
  ],
  providers: [
    // 全局JWT认证守卫
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
