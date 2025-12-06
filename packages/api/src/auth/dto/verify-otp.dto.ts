import { IsString, Length } from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class VerifyOtpDto extends BaseDto {
  @IsString()
  @Length(10, 15)
  phone!: string;

  @IsString()
  @Length(6, 6)
  code!: string;
}
