import { Exclude, Expose, Type } from 'class-transformer';

import { GetOneBaseResponseDto } from '../../commons/dto/get-one-base-response.dto';
import { GetOneOrganizationResponseDto } from '../../organization/dto/get-one-organization-response.dto';
import { GetOneRoleResponseDto } from './get-one-role-response.dto';

@Exclude()
export class GetOneUserResponseDto extends GetOneBaseResponseDto {
  @Expose()
  name!: string;

  @Expose()
  email?: string;

  @Expose()
  mobile?: string;

  @Expose()
  @Type(() => GetOneRoleResponseDto)
  roles?: GetOneRoleResponseDto[];

  @Expose()
  @Type(() => GetOneOrganizationResponseDto)
  organization?: GetOneOrganizationResponseDto;
}
