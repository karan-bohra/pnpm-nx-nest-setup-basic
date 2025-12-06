/* eslint-disable @typescript-eslint/no-explicit-any */
// packages/api/src/common/interceptors/ownership.interceptor.ts

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * OwnershipInterceptor automatically sets `createdBy` and `lastUpdatedBy`
 * on request bodies when a JWT-authenticated user is present.
 *
 * - For POST requests: sets both createdBy and lastUpdatedBy = user.id
 * - For PATCH/PUT requests: sets only lastUpdatedBy = user.id
 * - Otherwise, does nothing (e.g. for GET, DELETE, etc.)
 */
@Injectable()
export class OwnershipInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const user = request.user;

    if (user && request.body && typeof request.body === 'object') {
      const userId = user.id;

      if (request.method === 'POST') {
        request.body.createdBy = userId;
        request.body.lastUpdatedBy = userId;
        request.body.organizationId = user.organizationId || null;
      } else if (request.method === 'PATCH' || request.method === 'PUT') {
        request.body.lastUpdatedBy = userId;
        request.body.organizationId = user.organizationId || null;
      }
    }

    return next.handle();
  }
}
