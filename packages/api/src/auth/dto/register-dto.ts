import { IsString, IsUUID, Length } from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class RegisterDto extends BaseDto {
  @IsString()
  @Length(10, 15)
  phone?: string;

  @IsString()
  @Length(6, 100)
  password!: string;

  @IsString()
  @Length(2, 100)
  name!: string;

  @IsString()
  @Length(5, 100)
  email!: string;

  @IsUUID()
  organizationId!: string;
}
