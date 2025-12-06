import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonConfigService } from '../app/config/common-config.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { EmailVerification } from './entities/email-verification.entity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthService } from './services/auth.service';
import { EmailVerificationService } from './services/email-verification.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

const commonConfigService = new CommonConfigService(process.env);

@Module({
  imports: [
    TypeOrmModule.forFeature([EmailVerification]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      global: true,
      secret: commonConfigService.secretJwtKey,
    }),
    UsersModule,
    NotificationsModule,
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: CommonConfigService,
      useFactory: () => commonConfigService,
    },
    AuthService,
    JwtAuthGuard,
    JwtStrategy,
    LocalStrategy,
    EmailVerificationService,
  ],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}
