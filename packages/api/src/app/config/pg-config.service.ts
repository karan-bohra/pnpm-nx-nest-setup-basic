import * as Joi from 'joi';
import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { AllEntities } from './all-entities';

export class DbConfigService {
  private validatedConfig;

  constructor(env: { [k: string]: string | undefined }) {
    const schema = Joi.object({
      POSTGRES_HOST: Joi.string().required(),
      POSTGRES_PORT: Joi.number().default(5432).required(),
      POSTGRES_USER: Joi.string().required(),
      POSTGRES_PASSWORD: Joi.string().required(),
      POSTGRES_DATABASE: Joi.string().required(),
    }).unknown(true);

    const { value, error } = schema.validate(env, { abortEarly: false });
    if (error) {
      throw new Error(
        `Database configuration validation error: ${error.message}`
      );
    }
    this.validatedConfig = value;
  }

  get typeOrmConfig(): DataSourceOptions {
    const {
      POSTGRES_HOST,
      POSTGRES_PORT,
      POSTGRES_USER,
      POSTGRES_PASSWORD,
      POSTGRES_DATABASE,
    } = this.validatedConfig;

    const isLocalhost =
      POSTGRES_HOST === 'localhost' || POSTGRES_HOST === '127.0.0.1';

    return {
      type: 'postgres',
      host: POSTGRES_HOST,
      port: POSTGRES_PORT,
      username: POSTGRES_USER,
      password: POSTGRES_PASSWORD,
      database: POSTGRES_DATABASE,
      entities: AllEntities,
      synchronize: true,
      migrationsTableName: 'typeormMigrations',
      migrations: [
        join(__dirname, '..', '..', 'commons', 'migrations', '*.{ts,js}'),
      ],
      ssl: isLocalhost
        ? false
        : {
            rejectUnauthorized: false,
          },
    };
  }
}
