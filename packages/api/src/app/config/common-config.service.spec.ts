import { CommonConfigService } from './common-config.service';

describe('CommonConfigService', () => {
  let commonConfigService: CommonConfigService;
  let env: {
    [x: string]: string | number | undefined;
    PORT?: number;
    NODE_ENV?: string;
    DEPLOYED_VERSION?: string;
    DEPLOYED_AT?: string;
    IP_LOCATION_API_KEY?: string;
    SECRET_ENCRYPTION_KEY?: string;
    SECRET_JWT_KEY?: string;
    WEBMASTER_USERNAME?: string;
    WEBMASTER_PASSWORD?: string;
    AWS_REGION?: string;
    AWS_ACCESS_KEY_ID?: string;
    AWS_SECRET_ACCESS_KEY?: string;
    AWS_SES_DEFAULT_EMAIL?: string;
    BASE_URL: string;
  };

  beforeEach(() => {
    env = {
      PORT: 3000,
      NODE_ENV: 'development',
      DEPLOYED_VERSION: 'ver-34d42c753172fd28b13db856b0b2fb8717b78f72-158-1',
      DEPLOYED_AT: '"2023-11-30T12:05:09.000Z"',
      IP_LOCATION_API_KEY: '3FB2BA880EE7F3CFA8E266DD9CF41DDD',
      SECRET_ENCRYPTION_KEY: '062c3da7502e11ac27bbdcfd68dbaad1',
      SECRET_JWT_KEY: '062c3da7502e11ac27bbdcfd68dbaad1',
      WEBMASTER_USERNAME: 'wm-staging',
      WEBMASTER_PASSWORD: 'password123',
      AWS_REGION: 'ap-south-1',
      AWS_ACCESS_KEY_ID: 'AKIAXXXXXXXXXXXXX',
      AWS_SECRET_ACCESS_KEY: 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
      AWS_SES_DEFAULT_EMAIL: 'hello@karanbohra.com',
      BASE_URL: 'http://localhost:3000',
    };

    commonConfigService = new CommonConfigService(env);
  });

  describe('appBaseUrl', () => {
    it('should return the correct application base URL', () => {
      expect(commonConfigService.appBaseUrl).toBe('http://localhost:3000');
    });
  });

  describe('awsRegion', () => {
    it('should return the correct AWS region', () => {
      expect(commonConfigService.awsRegion).toBe('ap-south-1');
    });
  });

  describe('awsAccessKeyId', () => {
    it('should return the correct AWS access key ID', () => {
      expect(commonConfigService.awsAccessKeyId).toBe('AKIAXXXXXXXXXXXXX');
    });
  });

  describe('awsSecretAccessKey', () => {
    it('should return the correct AWS secret access key', () => {
      expect(commonConfigService.awsSecretAccessKey).toBe(
        'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'
      );
    });
  });

  describe('awsSesDefaultEmail', () => {
    it('should return the correct AWS SES default email', () => {
      expect(commonConfigService.awsSesDefaultEmail).toBe(
        'hello@karanbohra.com'
      );
    });
  });

  describe('constructor', () => {
    it('should correctly initialize with valid environment variables', () => {
      expect(commonConfigService).toBeDefined();
    });

    it('should throw an error with invalid environment variables', () => {
      expect(() => new CommonConfigService({})).toThrow();
    });
  });

  describe('webmasterUsername', () => {
    it('should return the correct webmaster username', () => {
      expect(commonConfigService.webmasterUsername).toBe('wm-staging');
    });
  });

  describe('webmasterPassword', () => {
    it('should return the correct webmaster password', () => {
      expect(commonConfigService.webmasterPassword).toBe('password123');
    });
  });

  describe('deployedVersion', () => {
    it('should return the correct Deployed version', () => {
      expect(commonConfigService.deployedVersion).toBe(
        'ver-34d42c753172fd28b13db856b0b2fb8717b78f72-158-1'
      );
    });
  });

  describe('deployedAt', () => {
    it('should return the correct Deployed at value', () => {
      expect(commonConfigService.deployedAt).toBe('"2023-11-30T12:05:09.000Z"');
    });
  });

  describe('IpLocationApiKey', () => {
    it('should return the correct IpLocationApiKey value', () => {
      expect(commonConfigService.ipLocationApiKey).toBe(
        '3FB2BA880EE7F3CFA8E266DD9CF41DDD'
      );
    });
  });

  describe('getPort', () => {
    it('should return the correct PORT value', () => {
      expect(commonConfigService.port).toBe(3000); // Expect a number instead of a string
    });
  });

  describe('getEncryptionKey', () => {
    it('should return the correct PORT value', () => {
      expect(commonConfigService.secretEncryptionKey).toBe(
        '062c3da7502e11ac27bbdcfd68dbaad1'
      );
    });
  });

  describe('getJwtKey', () => {
    it('should return the correct JWT key', () => {
      expect(commonConfigService.secretJwtKey).toBe(
        '062c3da7502e11ac27bbdcfd68dbaad1'
      );
    });
  });

  // isProduction Method Test
  describe('isProduction', () => {
    it('should return true for production mode', () => {
      commonConfigService = new CommonConfigService({
        ...env,
        NODE_ENV: 'production',
      });
      expect(commonConfigService.isProduction).toBeTruthy();
    });

    it('should return false for non-production modes', () => {
      expect(commonConfigService.isProduction).toBeFalsy();
    });
  });
});
