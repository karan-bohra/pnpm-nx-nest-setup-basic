// src/notification/dto/send-email.dto.ts
import { EmailTemplateKey } from '@splitwise-platform/platform-types';
import {
  IsEmail,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class SendEmailDto extends BaseDto {
  @IsEmail()
  to!: string;

  @IsEnum(EmailTemplateKey)
  templateKey!: EmailTemplateKey;

  @IsObject()
  @IsOptional()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  templateData?: Record<string, any>; // e.g. { userName: 'Karan', verificationLink: '...' }

  @IsString()
  @IsOptional()
  replyTo?: string;
}
