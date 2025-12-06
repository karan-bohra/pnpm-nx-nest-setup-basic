import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  RequestOtpResponse,
  VerifyOtpResponse,
} from '@splitwise-platform/platform-types';
import { Request } from 'express';
import { NoAuthGuard } from '../commons/decorators/no-auth-guard.decorator';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register-dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthService } from './services/auth.service';
import { EmailVerificationService } from './services/email-verification.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly emailVerificationService: EmailVerificationService
  ) {}

  @NoAuthGuard()
  @Post('request-otp')
  async requestOtp(@Body() dto: RequestOtpDto): Promise<RequestOtpResponse> {
    return await this.authService.requestOtp(dto.phone);
  }

  @NoAuthGuard()
  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto): Promise<VerifyOtpResponse> {
    return this.authService.verifyOtp(dto.phone, dto.code);
  }

  @NoAuthGuard()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Req() req: Request): Promise<VerifyOtpResponse> {
    return this.authService.login(req.user as User);
  }

  @NoAuthGuard()
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<Partial<User>> {
    return this.authService.register(dto);
  }

  /**
   * POST /auth/email/send-verification
   * User must be logged in – sends a verification email.
   */
  @Post('email/verification/:userId')
  async sendVerification(@Param('userId') userId: string) {
    await this.emailVerificationService.sendVerificationEmailForUser(userId);
    return { message: 'Verification email sent (if not already verified).' };
  }

  /**
   * GET /auth/email/verify?token=...
   * This is the endpoint your frontend calls after user clicks the email link.
   * You can also redirect from here to a "verified" page.
   */
  @NoAuthGuard()
  @Get('email/verify')
  async verify(@Query('token') token: string) {
    const user = await this.emailVerificationService.verifyEmailByToken(token);
    return {
      message: 'Email verified successfully.',
      userId: user.id,
    };
  }
}
