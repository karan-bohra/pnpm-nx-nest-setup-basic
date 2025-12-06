import { EmailVerification } from '../../auth/entities/email-verification.entity';
import { EmailTemplate } from '../../notifications/entities/email-template.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { Permission } from '../../users/entities/permission.entity';
import { Role } from '../../users/entities/role.entity';
import { User } from '../../users/entities/user.entity';

export const AllEntities = [
  User,
  Role,
  Permission,
  Organization,
  EmailTemplate,
  EmailVerification,
];
