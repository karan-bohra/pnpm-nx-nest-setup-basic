import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonConfigService } from '../app/config/common-config.service';
import { OrganizationModule } from '../organization/organization.module';
import { PermissionsController } from './controllers/permissions.controller';
import { RolesController } from './controllers/roles.controller';
import { UsersController } from './controllers/users.controller';
import { Permission } from './entities/permission.entity';
import { Role } from './entities/role.entity';
import { User } from './entities/user.entity';
import { PermissionsService } from './services/permissions.service';
import { RolesService } from './services/roles.service';
import { UsersService } from './services/users.service';
const commonConfigService = new CommonConfigService(process.env);

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Permission]),
    HttpModule.register({}),
    BullModule.registerQueue({
      name: 'usersProcessQueue',
    }),
    OrganizationModule,
  ],
  providers: [
    {
      provide: CommonConfigService,
      useFactory: () => commonConfigService,
    },
    UsersService,
    RolesService,
    PermissionsService,
  ],
  controllers: [UsersController, RolesController, PermissionsController],
  exports: [UsersService],
})
export class UsersModule {}
