import * as Joi from 'joi';

export class CommonConfigService {
  private validatedConfig;

  constructor(env: { [k: string]: string | number | undefined }) {
    const schema = Joi.object({
      DEPLOYED_AT: Joi.string().required().default('Unknown'),
      DEPLOYED_VERSION: Joi.string().required().default('Unknown'),
      IP_LOCATION_API_KEY: Joi.string().required(),
      PORT: Joi.number().required().default(3000),
      NODE_ENV: Joi.string()
        .valid('development', 'production')
        .default('development'),
      WEBMASTER_USERNAME: Joi.string().required(),
      WEBMASTER_PASSWORD: Joi.string().required(),
      SECRET_ENCRYPTION_KEY: Joi.string().hex().length(32).required(),
      SECRET_JWT_KEY: Joi.string().required(),
      AWS_REGION: Joi.string().required(),
      AWS_ACCESS_KEY_ID: Joi.string().required(),
      AWS_SECRET_ACCESS_KEY: Joi.string().required(),
      AWS_SES_DEFAULT_EMAIL: Joi.string().email().required(),
      BASE_URL: Joi.string().uri().required(),
    }).unknown(true);

    const { value, error } = schema.validate(env, { abortEarly: false });
    if (error) {
      throw new Error(`Configuration validation error: ${error.message}`);
    }
    this.validatedConfig = value;
  }

  private getValue<T>(key: string): T {
    const value = this.validatedConfig[key];
    if (value === undefined) {
      throw new Error(`Config key not found: ${key}`);
    }
    return value;
  }

  get appBaseUrl(): string {
    return this.getValue<string>('BASE_URL');
  }

  get awsRegion(): string {
    return this.getValue<string>('AWS_REGION');
  }

  get awsAccessKeyId(): string {
    return this.getValue<string>('AWS_ACCESS_KEY_ID');
  }

  get awsSecretAccessKey(): string {
    return this.getValue<string>('AWS_SECRET_ACCESS_KEY');
  }

  get awsSesDefaultEmail(): string {
    return this.getValue<string>('AWS_SES_DEFAULT_EMAIL');
  }

  get webmasterUsername(): string {
    return this.getValue<string>('WEBMASTER_USERNAME') || 'webmaster';
  }

  get webmasterPassword(): string {
    return this.getValue<string>('WEBMASTER_PASSWORD');
  }

  get deployedAt(): string {
    return this.getValue<string>('DEPLOYED_AT');
  }

  get deployedVersion(): string {
    return this.getValue<string>('DEPLOYED_VERSION');
  }

  get ipLocationApiKey(): string {
    return this.getValue<string>('IP_LOCATION_API_KEY');
  }

  get secretEncryptionKey(): string {
    return this.getValue<string>('SECRET_ENCRYPTION_KEY');
  }

  get secretJwtKey(): string {
    return this.getValue<string>('SECRET_JWT_KEY');
  }

  get port(): number {
    return this.getValue<number>('PORT');
  }

  get isProduction(): boolean {
    return this.getValue<string>('NODE_ENV') === 'production';
  }
}
