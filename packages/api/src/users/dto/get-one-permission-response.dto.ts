import { Exclude, Expose } from 'class-transformer';

import { GetOneBaseResponseDto } from '../../commons/dto/get-one-base-response.dto';

@Exclude()
export class GetOnePermissionResponseDto extends GetOneBaseResponseDto {
  @Expose()
  name!: string;

  @Expose()
  key!: string;

  @Expose()
  description?: string;
}
