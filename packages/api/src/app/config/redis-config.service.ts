import { RegisterQueueOptions } from '@nestjs/bullmq';
import type { CacheModuleOptions } from '@nestjs/common/cache';

import type { QueueOptions } from 'bullmq';
import * as redisStore from 'cache-manager-redis-store';

import * as Joi from 'joi';

export class RedisConfigService {
  private validatedConfig;

  constructor(env: { [k: string]: string | number | undefined }) {
    const schema = Joi.object({
      REDIS_HOST: Joi.string().required(),
      REDIS_PORT: Joi.number().default(6379),
      REDIS_BULL_HOST: Joi.string().required(),
      REDIS_BULL_PORT: Joi.number().default(6379),
    }).unknown(true);

    const { value, error } = schema.validate(env, { abortEarly: false });
    if (error) {
      throw new Error(`Cache configuration validation error: ${error.message}`);
    }
    this.validatedConfig = value;
  }

  get cacheConfig(): CacheModuleOptions {
    return {
      store: redisStore as any,
      isGlobal: true,
      host: this.validatedConfig.REDIS_HOST,
      port: this.validatedConfig.REDIS_PORT,
      ttl: 25 * 60 * 1000,
      connectTimeout: 10000,
    };
  }

  get bullConfig(): QueueOptions {
    return {
      connection: {
        host: this.validatedConfig.REDIS_BULL_HOST,
        port: this.validatedConfig.REDIS_BULL_PORT,
        connectTimeout: 10000,
      },
    };
  }

  get bullQueues(): RegisterQueueOptions {
    return {
      name: 'globalQueue',
      connection: this.bullConfig.connection,
      // other settings specific to globalQueue
    };
  }
}
