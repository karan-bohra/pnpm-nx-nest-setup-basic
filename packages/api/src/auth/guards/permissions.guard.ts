import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { NO_AUTH_GUARD } from '../../commons/decorators/no-auth-guard.decorator';
import { UsersService } from '../../users/services/users.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.get<boolean>(
      NO_AUTH_GUARD,
      context.getHandler()
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = await this.usersService.findOne(request.user.id);

    const isSuperAdmin = user.roles.some((role) => role.name === 'super-admin');

    if (isSuperAdmin) return true; // Bypass guard for super admins

    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Email not verified');
    }

    const method = request.method; // GET, POST, etc.
    const route = request.route.path; // '/users'

    const key = `${method}_${route}`;

    const rolePermission = user.roles.some((role) =>
      role.permissions.some((permission) => permission.key === key)
    );

    if (rolePermission) return true;

    throw new UnauthorizedException('Route access denied');
  }
}
