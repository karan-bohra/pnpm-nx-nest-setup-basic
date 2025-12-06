// packages/api/src/organizations/dto/create-organization.dto.ts
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { BaseDto } from '../../models/base.dto';

export class CreateOrganizationDto extends BaseDto {
  @IsString()
  @Length(5, 150)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  address?: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  website?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  code?: string;
}
