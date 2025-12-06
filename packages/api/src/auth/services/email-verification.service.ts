// auth/services/email-verification.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EmailTemplateKey } from '@splitwise-platform/platform-types';
import { randomBytes } from 'crypto';
import { LessThan, Repository } from 'typeorm';
import { CommonConfigService } from '../../app/config/common-config.service';
import { EmailNotificationService } from '../../notifications/services/email-notification.service';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/services/users.service';
import { EmailVerification } from '../entities/email-verification.entity';

@Injectable()
export class EmailVerificationService {
  constructor(
    @InjectRepository(EmailVerification)
    private readonly emailVerRepo: Repository<EmailVerification>,
    private readonly usersService: UsersService,
    private readonly commonConfigService: CommonConfigService,
    private readonly emailNotifications: EmailNotificationService
  ) {}

  /**
   * Create / reuse a verification token for this user and send email.
   */
  async sendVerificationEmailForUser(userId: string): Promise<void> {
    const user = await this.usersService.findOne(userId);

    if (user.isEmailVerified) {
      // Already verified – you can either silently return or throw
      return;
    }

    // Clean up *old* expired tokens for this user (optional)
    await this.emailVerRepo.delete({
      userId: user.id,
      used: false,
      expiresAt: LessThan(new Date()),
    });

    const token = this.generateToken();
    const expiresAt = this.generateExpiry(24); // 24 hours

    const record = this.emailVerRepo.create({
      userId: user.id,
      token,
      expiresAt,
      used: false,
    });
    await this.emailVerRepo.save(record);

    const frontendBaseUrl = this.commonConfigService.appBaseUrl;
    const verifyUrl = `${frontendBaseUrl}/email/verify?token=${encodeURIComponent(
      token
    )}`;

    await this.emailNotifications.sendTemplatedEmail({
      templateKey: EmailTemplateKey.EMAIL_VERIFICATION,
      to: user.email,
      templateData: {
        userName: user.name || 'There',
        verificationLink: verifyUrl,
        brandName: 'Splitfox', // or from config / org
        supportEmail: 'support@splitfox.in', // or from config
      },
    });
  }

  /**
   * Called when user clicks the verify link (?token=...).
   */
  async verifyEmailByToken(token: string): Promise<User> {
    const record = await this.emailVerRepo.findOne({
      where: { token },
    });

    if (!record) {
      throw new NotFoundException('Invalid or expired verification link');
    }

    if (record.used) {
      throw new BadRequestException('Verification link has already been used');
    }

    if (record.expiresAt < new Date()) {
      throw new BadRequestException('Verification link has expired');
    }

    const user = await this.usersService.findOne(record.userId);
    if (!user) {
      throw new NotFoundException('User not found for this verification link');
    }

    await this.usersService.update(user.id, {
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    });

    // Mark token as used
    record.used = true;
    await this.emailVerRepo.save(record);

    return user;
  }

  private generateToken(): string {
    return randomBytes(32).toString('hex'); // 64-char hex
  }

  private generateExpiry(hours: number): Date {
    const now = new Date();
    now.setHours(now.getHours() + hours);
    return now;
  }
}
