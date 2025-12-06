import { BullModule } from '@nestjs/bullmq';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionGuard } from '../auth/guards/permissions.guard';
import { CategoriesModule } from '../categories/categories.module';
import { OwnershipInterceptor } from '../commons/interceptors/ownership.interceptor';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrganizationModule } from '../organization/organization.module';
import { UsersModule } from '../users/users.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbConfigService } from './config/pg-config.service';
import { RedisConfigService } from './config/redis-config.service';

const dbConfigService = new DbConfigService(process.env);
const redisConfigService = new RedisConfigService(process.env);

@Module({
  imports: [
    CacheModule.register(redisConfigService.cacheConfig),
    TypeOrmModule.forRoot(dbConfigService.typeOrmConfig),
    BullModule.forRoot(redisConfigService.bullConfig),
    BullModule.registerQueue(redisConfigService.bullQueues),
    AuthModule,
    UsersModule,
    CategoriesModule,
    OrganizationModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: OwnershipInterceptor,
    },
    AppService,
  ],
})
export class AppModule {}
