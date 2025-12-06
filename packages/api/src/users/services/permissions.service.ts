import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { Permission } from '../entities/permission.entity';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permRepo: Repository<Permission>
  ) {}

  async create(createDto: CreatePermissionDto): Promise<Permission> {
    const permission = this.permRepo.create(createDto);
    return this.permRepo.save(permission);
  }

  async findAll(): Promise<Permission[]> {
    return this.permRepo.find();
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permRepo.findOneBy({ id });
    if (!permission) {
      throw new Error(`Permission with id ${id} not found`);
    }
    return permission;
  }

  async findByIds(ids: string[]): Promise<Permission[]> {
    if (!ids || ids.length === 0) {
      return [];
    }
    const permissions = await this.permRepo.findBy({
      id: In(ids),
      isArchived: false,
    });
    if (permissions.length !== ids.length) {
      const missingIds = ids.filter(
        (id) => !permissions.some((p) => p.id === id)
      );
      throw new Error(
        `Permissions with ids ${missingIds.join(', ')} not found`
      );
    }
    return permissions;
  }

  async syncPermissions(permissions: string[]): Promise<Permission[]> {
    const finalPermissionsCollection = [];

    for (const permissionKey of permissions) {
      let permissionExists;
      try {
        permissionExists = await this.permRepo.findOne({
          where: { key: permissionKey },
        });
      } catch (e) {
        console.error(e);
      }

      if (!permissionExists) {
        const newPermission = await this.create({
          name: permissionKey,
          key: permissionKey,
          description: permissionKey,
        });

        finalPermissionsCollection.push({ newPermission, new: true });
      } else {
        finalPermissionsCollection.push(permissionExists);
      }
    }

    return this.findAll();
  }
}
