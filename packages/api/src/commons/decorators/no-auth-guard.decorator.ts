import { SetMetadata } from '@nestjs/common';

export const NO_AUTH_GUARD = 'noAuthGuard';
export const NoAuthGuard = () => SetMetadata(NO_AUTH_GUARD, true);
