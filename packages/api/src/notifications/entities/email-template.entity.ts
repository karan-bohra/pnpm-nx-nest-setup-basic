// src/notification/entities/email-template.entity.ts
import { Column, Entity, Index, Unique, VersionColumn } from 'typeorm';
import { BaseEntity } from '../../models/base.entity';

@Entity({ name: 'email_templates' })
@Unique(['key', 'sesName'])
export class EmailTemplate extends BaseEntity {
  /**
   * Logical key used in your code, e.g. "EMAIL_VERIFICATION", "PASSWORD_RESET".
   */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100 })
  key!: string;

  /**
   * Actual SES TemplateName. Keep unique per region.
   * You can use something like: app-email-verification-v1
   */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100 })
  sesName!: string;

  @Column({ type: 'varchar', length: 255 })
  subject!: string;

  @Column({ type: 'text' })
  html!: string;

  @Column({ type: 'text' })
  text!: string;

  @VersionColumn()
  version!: number;

  @Column({ type: 'jsonb', default: () => `'[]'` })
  variables!: string[];

  /**
   * Optional: reserved for future multi-tenant use.
   * For now keep null = global template.
   */
  @Column({ name: 'organization_id', type: 'uuid', nullable: true })
  organizationId?: string | null;
}
