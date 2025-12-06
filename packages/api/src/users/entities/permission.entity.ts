import { Column, Entity, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../models/base.entity';
import { Role } from './role.entity';

@Entity('permissions')
export class Permission extends BaseEntity {
  @Column({ unique: true })
  name!: string;

  @Column({ unique: true })
  key!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles!: Role[];
}
