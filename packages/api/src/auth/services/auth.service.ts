import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  RequestOtpResponse,
  VerifyOtpResponse,
} from '@splitwise-platform/platform-types';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/services/users.service';
import { RegisterDto } from '../dto/register-dto';
import { EmailVerificationService } from './email-verification.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly emailVerificationService: EmailVerificationService
  ) {}

  async requestOtp(phone: string): Promise<RequestOtpResponse> {
    // TODO: Implement OTP request logic
    return {
      success: true,
      message: `OTP requested for phone: ${phone}`,
    };
  }

  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResponse> {
    // TODO: Implement OTP verification logic
    console.log(`Verifying OTP ${otp} for phone ${phone}`);
    const user = await this.usersService.findByPhone(phone);

    if (!user) {
      throw new UnauthorizedException('User not found with this phone.');
    }

    const payload = { sub: user.id, phone: user.phone };
    const token = this.jwtService.sign(payload);

    return { token, userId: user.id };
  }

  private async isPasswordMatch(
    providedPassword: string,
    storedPassword: string
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(providedPassword, storedPassword);
    } catch (error) {
      console.error('An error occurred during password comparison:', error);
      throw new InternalServerErrorException(
        'An error occurred during authentication.'
      );
    }
  }

  private excludeSensitiveUserInfo(user: User): Partial<User> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUserInfo } = user;
    return safeUserInfo || null;
  }

  async validateUser(
    req: Request,
    email: string,
    pass: string
  ): Promise<Partial<User> | null> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return null;
    }
    try {
      if (await this.isPasswordMatch(pass, user.password || '')) {
        return this.excludeSensitiveUserInfo(user);
      } else {
        throw new UnauthorizedException('Invalid credentials provided.');
      }
    } catch (error) {
      console.error('An error occurred during user validation:', error);
      throw error;
    }
  }

  async register({
    phone,
    password,
    name,
    email,
    organizationId,
  }: RegisterDto): Promise<Partial<User>> {
    const existingUserEmail = await this.usersService.findByEmail(email);
    if (existingUserEmail) {
      throw new UnauthorizedException('User already exists with this email.');
    }

    const existingUserPhone = phone
      ? await this.usersService.findByPhone(phone)
      : null;

    if (existingUserPhone) {
      throw new UnauthorizedException('User already exists with this phone.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({
      phone,
      password: hashedPassword,
      name,
      email,
      organizationId,
    });
    await this.emailVerificationService.sendVerificationEmailForUser(user.id);

    return this.excludeSensitiveUserInfo(user);
  }

  async login(user: User): Promise<{ token: string; userId: string }> {
    const payload = { sub: user.id, phone: user.phone };
    const token = this.jwtService.sign(payload);
    return { token, userId: user.id };
  }
}
