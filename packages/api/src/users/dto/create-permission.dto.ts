import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class CreatePermissionDto extends BaseDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  key!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
