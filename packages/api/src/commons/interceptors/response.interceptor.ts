import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { plainToClass } from 'class-transformer';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Role } from '../../users/entities/role.entity';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, T> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(private readonly dto: new (...args: any) => T) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<T> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user) {
      return next.handle().pipe(
        map((data) => {
          const request = context.switchToHttp().getRequest();
          const userRoleKey = request.user.roles?.map(
            (item: Role) => item.name
          );

          // Groups now only considers the single role of the user
          const groups: string[] = userRoleKey || [];
          return plainToClass(this.dto, data, {
            groups: userRoleKey ? groups : undefined,
            excludeExtraneousValues: true,
          });
        })
      );
    } else return next.handle();
  }
}
