import { Exclude, Expose } from 'class-transformer';

import { GetOneBaseResponseDto } from '../../commons/dto/get-one-base-response.dto';

@Exclude()
export class GetOneOrganizationResponseDto extends GetOneBaseResponseDto {
  @Expose()
  name!: string;

  @Expose()
  address?: string;

  @Expose()
  website?: string;

  @Expose()
  code?: string;
}
