import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RolesService } from '../services/roles.service';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  /** POST /roles */
  @Post()
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  /** GET /roles */
  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  /** GET /roles/:id */
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.rolesService.findOne(id);
  }

  /** PUT /roles/:id */
  @Put(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateRoleDto
  ) {
    return this.rolesService.update(id, dto);
  }

  /**
   * POST /roles/:id/permissions
   * Attach multiple permissions to this role.
   */
  @Post(':id/permissions')
  addPermissions(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('permissions') permissions: string[]
  ) {
    // Validate each permission as UUID
    permissions.forEach((perm) => {
      new ParseUUIDPipe().transform(perm, {
        type: 'body',
        data: 'permissions',
      });
    });
    return this.rolesService.addPermissions(id, permissions);
  }

  /**
   * DELETE /roles/:id/permissions/:permId
   * Detach a single permission from this role.
   */
  @Delete(':id/permissions/:permId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removePermission(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('permId', new ParseUUIDPipe()) permId: string
  ) {
    return this.rolesService.removePermission(id, permId);
  }
}
