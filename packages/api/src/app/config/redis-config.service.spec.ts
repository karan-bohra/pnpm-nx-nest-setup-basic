import { RedisConfigService } from './redis-config.service';

describe('RedisConfigService', () => {
  const baseEnv = {
    REDIS_HOST: 'localhost',
    REDIS_PORT: 6379,
    REDIS_PASSWORD: 'secret',
    REDIS_BULL_HOST: 'localhost',
    REDIS_BULL_PORT: '19330',
    REDIS_BULL_PASSWORD: 'secret123',
  };

  describe('Validation', () => {
    it('should throw an error if required Redis configuration variables are missing', () => {
      expect(() => new RedisConfigService({})).toThrowError(
        /Cache configuration validation error/
      );
    });
  });

  describe('cacheConfig getter', () => {
    it('should return correct CacheModuleOptions', () => {
      const service = new RedisConfigService(baseEnv);
      const cacheConfig = service.cacheConfig;

      expect(cacheConfig.store).toBeDefined();
      expect(cacheConfig.isGlobal).toBeTruthy();
      expect(cacheConfig.ttl).toBe(25 * 60 * 1000);
      expect(cacheConfig.host).toBe(baseEnv.REDIS_HOST);
      expect(cacheConfig.port).toBe(baseEnv.REDIS_PORT);
      expect(cacheConfig.password).toBe(baseEnv.REDIS_PASSWORD);
    });
  });

  describe('bullConfig getter', () => {
    it('should return correct QueueOptions for BullMQ', () => {
      const service = new RedisConfigService(baseEnv);
      const bullConfig = service.bullConfig;

      expect(bullConfig.connection).toBeDefined();
    });
  });

  describe('bullQueues getter', () => {
    it('should return correct RegisterQueueOptions for BullMQ queues', () => {
      const service = new RedisConfigService(baseEnv);
      const bullQueues = service.bullQueues;

      expect(bullQueues.name).toBe('globalQueue');
    });
  });
});
