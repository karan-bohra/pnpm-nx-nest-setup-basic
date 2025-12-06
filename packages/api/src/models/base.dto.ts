import { IsOptional, IsUUID } from 'class-validator';

export class BaseDto {
  @IsOptional()
  @IsUUID()
  createdBy?: string;

  @IsOptional()
  @IsUUID()
  lastUpdatedBy?: string;
}
