import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

/**
 * DTO for updating user properties
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
