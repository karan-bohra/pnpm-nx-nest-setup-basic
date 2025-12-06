import { Exclude, Expose, Type } from 'class-transformer';

import { GetOneBaseResponseDto } from '../../commons/dto/get-one-base-response.dto';
import { GetOnePermissionResponseDto } from './get-one-permission-response.dto';

@Exclude()
export class GetOneRoleResponseDto extends GetOneBaseResponseDto {
  @Expose()
  name!: string;

  @Expose()
  description?: string;

  @Expose()
  @Type(() => GetOnePermissionResponseDto)
  permissions?: GetOnePermissionResponseDto[];
}
