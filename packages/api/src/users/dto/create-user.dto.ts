import { Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class CreateUserDto extends BaseDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @Length(1, 15)
  phone?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  roleIds?: string[];

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsOptional()
  @Length(5, 25)
  email!: string;

  @IsString()
  @IsOptional()
  @Length(6, 15)
  password?: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsOptional()
  @Length(1, 50)
  name?: string;

  @IsBoolean()
  @IsOptional()
  isEmailVerified?: boolean;

  @IsDate()
  @IsOptional()
  emailVerifiedAt?: Date;

  @IsOptional()
  @IsUUID()
  organizationId?: string | null;
}
