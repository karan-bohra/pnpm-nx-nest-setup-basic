// packages/api/src/auth/roles/roles.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from '@splitwise-platform/platform-types';
import { In, Repository } from 'typeorm';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { Role } from '../entities/role.entity';
import { PermissionsService } from './permissions.service';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    private readonly permsService: PermissionsService
  ) {}

  async checkEssentialRoles(): Promise<void> {
    const essentialRoles = Object.values(UserRole);

    const roles = await this.roleRepo.findBy({
      name: In(essentialRoles),
    });

    if (!(roles.length === essentialRoles.length)) {
      console.warn('Essential roles are missing, creating them...');
      await this.createEssentialRoles();
    }
  }

  async createEssentialRoles(): Promise<void> {
    const essentialRoles = Object.values(UserRole);
    const existingRoles = await this.roleRepo.findBy({
      name: In(essentialRoles),
    });

    const missingRoles = essentialRoles.filter(
      (role) => !existingRoles.some((r) => r.name === role)
    );
    if (missingRoles.length > 0) {
      await this.roleRepo.save(
        missingRoles.map((name) => this.roleRepo.create({ name }))
      );
    }
  }

  /**
   * Create a new role. If permissionIds are provided, attach them.
   */
  async create(dto: CreateRoleDto): Promise<Role> {
    const { name, description, permissionIds } = dto;

    // 1) Ensure name is unique (optional: could rely on a unique DB constraint)
    const existing = await this.roleRepo.findOne({ where: { name } });
    if (existing) {
      throw new BadRequestException(`Role with name "${name}" already exists`);
    }

    // 2) Create the role entity
    const role = this.roleRepo.create({ name, description });

    // 3) If any permission IDs were passed, load them and attach
    if (permissionIds && permissionIds.length) {
      const perms = await this.permsService.findByIds(permissionIds);
      if (perms.length !== permissionIds.length) {
        throw new NotFoundException('One or more permissionIds not found');
      }
      role.permissions = perms;
    }

    return this.roleRepo.save(role);
  }

  /** Retrieve all roles (with their permissions) */
  findAll(): Promise<Role[]> {
    return this.roleRepo.find({ relations: ['permissions'] });
  }

  /** Retrieve a single role by ID (including permissions) */
  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepo.findOne({
      where: { id },
      relations: ['permissions'],
    });
    if (!role) {
      throw new NotFoundException(`Role with id "${id}" not found`);
    }
    return role;
  }

  /** Retrieve roles by their ids */
  async findByIds(ids: string[]): Promise<Role[]> {
    if (!ids || ids.length === 0) {
      return [];
    }
    const roles = await this.roleRepo.find({
      where: { id: In(ids) },
      relations: ['permissions'],
    });
    if (roles.length !== ids.length) {
      throw new NotFoundException('One or more roleIds not found');
    }
    return roles;
  }

  async findByName(name: string): Promise<Role | null> {
    const role = await this.roleRepo.findOne({
      where: { name },
      relations: ['permissions'],
    });

    return role;
  }

  /**
   * Update a role’s name, description, or (if provided) replace its permissions list.
   * Passing `permissionIds: []` will clear all permissions.
   */
  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    Object.assign(role, { name: dto.name, description: dto.description });

    if (dto.permissionIds) {
      // Replace entire permissions array
      const perms = await this.permsService.findByIds(dto.permissionIds);
      if (perms.length !== dto.permissionIds.length) {
        throw new NotFoundException('One or more permissionIds not found');
      }
      role.permissions = perms;
    }

    return this.roleRepo.save(role);
  }

  /** Add multiple permissions to a role’s existing list */
  async addPermissions(roleId: string, permissionIds: string[]): Promise<Role> {
    const role = await this.findOne(roleId);
    if (!permissionIds || permissionIds.length === 0) {
      throw new BadRequestException('No permission IDs provided');
    }

    for (const permissionId of permissionIds) {
      const perm = await this.permsService.findOne(permissionId);
      if (!perm) {
        throw new NotFoundException(
          `Permission with id "${permissionId}" not found`
        );
      }

      // If it’s already attached, no-op
      if (role.permissions?.some((p) => p.id === permissionId)) {
        return role;
      }

      role.permissions = [...(role.permissions || []), perm];
    }
    return this.roleRepo.save(role);
  }

  /** Remove a single permission from a role’s list */
  async removePermission(roleId: string, permissionId: string): Promise<Role> {
    const role = await this.findOne(roleId);
    const perms = (role.permissions || []).filter((p) => p.id !== permissionId);
    if (perms.length === (role.permissions?.length || 0)) {
      throw new NotFoundException(
        `Permission "${permissionId}" not attached to this role`
      );
    }
    role.permissions = perms;
    return this.roleRepo.save(role);
  }
}
