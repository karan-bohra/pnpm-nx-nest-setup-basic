import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app/app.module';
import { RolesService } from './users/services/roles.service';
import { UsersService } from './users/services/users.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function checkEssentials(app: any) {
  const services = [
    { service: RolesService, method: 'checkEssentialRoles' },
    { service: UsersService, method: 'checkWebmasterUser' },
  ];

  for (const { service, method } of services) {
    const instance = app.get(service);
    await instance[method]();
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  await checkEssentials(app);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  Logger.log(`🚀 Application is running on: http://localhost:${port}`);
}

bootstrap();
