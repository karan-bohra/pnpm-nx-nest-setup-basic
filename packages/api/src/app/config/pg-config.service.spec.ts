import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

import { DbConfigService } from './pg-config.service';

describe('DbConfigService', () => {
  describe('typeOrmConfig getter', () => {
    it('should return correct TypeORM config for local database', () => {
      const env = {
        POSTGRES_HOST: 'localhost',
        POSTGRES_PORT: '5432',
        POSTGRES_USER: 'user',
        POSTGRES_PASSWORD: 'password',
        POSTGRES_DATABASE: 'mydb',
      };
      const service = new DbConfigService(env);
      const config = service.typeOrmConfig as PostgresConnectionOptions;

      expect(config.host).toBe('localhost');
      expect(config.port).toBe(5432);
      expect(config.username).toBe('user');
      expect(config.password).toBe('password');
      expect(config.database).toBe('mydb');
      expect(config.ssl).toBeFalsy();
    });

    it('should return correct TypeORM config for remote database', () => {
      const env = {
        POSTGRES_HOST: 'remotehost',
        POSTGRES_PORT: '5432',
        POSTGRES_USER: 'remoteuser',
        POSTGRES_PASSWORD: 'remotepassword',
        POSTGRES_DATABASE: 'remotedb',
      };
      const service = new DbConfigService(env);
      const config = service.typeOrmConfig as PostgresConnectionOptions;

      expect(config.host).toBe('remotehost');
      expect(config.port).toBe(5432);
      expect(config.username).toBe('remoteuser');
      expect(config.password).toBe('remotepassword');
      expect(config.database).toBe('remotedb');
      expect(config.ssl).toEqual({ rejectUnauthorized: false });
    });
  });
});
