import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../models/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity({ name: 'organizations' })
export class Organization extends BaseEntity {
  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  address?: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  website?: string;

  @Column({ type: 'varchar', length: 10, unique: true, nullable: true })
  code?: string;

  @OneToMany(() => User, (user) => user.organization)
  users?: User[];
}
