/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { PermissionsService } from '../services/permissions.service';

@Controller('permissions')
export class PermissionsController {
  constructor(
    private readonly permsService: PermissionsService,
    private readonly httpAdapterHost: HttpAdapterHost
  ) {}

  /** POST /permissions */
  @Post()
  create(@Body() dto: CreatePermissionDto) {
    return this.permsService.create(dto);
  }

  /** GET /permissions */
  @Get()
  findAll() {
    return this.permsService.findAll();
  }

  @Get('sync')
  syncAllPermissions() {
    const app = this.httpAdapterHost.httpAdapter.getInstance() as any;
    const router = app._router;

    const routes = router.stack
      .map((layer: any) => {
        if (layer.route) {
          const path = layer.route?.path;
          const method = layer.route?.stack[0].method;
          return `${method.toUpperCase()}_${path}`;
        }
        return undefined;
      })
      .filter((item: any) => item !== undefined && !item?.includes('ACL'));

    return this.permsService.syncPermissions(routes);
  }

  /** GET /permissions/:id */
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.permsService.findOne(id);
  }
}
