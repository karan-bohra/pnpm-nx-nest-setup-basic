import { UserRole } from '@splitwise-platform/platform-types';
import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class GetOneBaseResponseDto {
  @Expose()
  id!: string;

  @Expose({ groups: [UserRole.SUPERADMIN, UserRole.ADMIN] })
  isArchived!: boolean;

  @Expose()
  @Type(() => Date)
  createdAt!: Date;

  @Expose({ groups: [UserRole.SUPERADMIN, UserRole.ADMIN] })
  createdBy?: string;

  @Type(() => Date)
  lastUpdatedAt!: Date;

  @Expose({ groups: [UserRole.SUPERADMIN, UserRole.ADMIN] })
  lastUpdatedBy?: string;

  @Expose({ groups: [UserRole.SUPERADMIN, UserRole.ADMIN] })
  internalRemark?: string;
}
