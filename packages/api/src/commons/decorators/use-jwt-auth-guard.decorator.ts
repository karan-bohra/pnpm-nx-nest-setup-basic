import { SetMetadata } from '@nestjs/common';

export const USE_JWT_AUTH_GUARD = 'useJwtAuthGuard';
export const UseJwtAuthGuard = () => SetMetadata(USE_JWT_AUTH_GUARD, true);
