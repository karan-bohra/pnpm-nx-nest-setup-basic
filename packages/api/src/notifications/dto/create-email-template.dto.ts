// src/notification/dto/create-email-template.dto.ts
import {
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class CreateEmailTemplateDto extends BaseDto {
  @IsString()
  @MaxLength(100)
  @IsNotEmpty()
  key!: string; // e.g. 'EMAIL_VERIFICATION'

  @IsString()
  @MaxLength(100)
  @IsNotEmpty()
  sesName!: string; // e.g. 'app-email-verification-v1'

  @IsString()
  @MaxLength(255)
  @IsNotEmpty()
  subject!: string;

  @IsString()
  @IsNotEmpty()
  html!: string;

  @IsString()
  @IsNotEmpty()
  text!: string;

  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsOptional()
  variables?: string[];

  @IsOptional()
  @IsUUID()
  organizationId?: string | null;
}
