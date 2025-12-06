import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CommonConfigService } from '../../app/config/common-config.service';
import { OrganizationService } from '../../organization/services/organization.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { User } from '../entities/user.entity';
import { RolesService } from './roles.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly commonConfigService: CommonConfigService,
    private readonly rolesService: RolesService,
    private readonly organizationService: OrganizationService
  ) {}

  async checkWebmasterUser(): Promise<void> {
    const users = await this.userRepo.findBy({
      email: this.commonConfigService.webmasterUsername,
    });

    if (!users.length) {
      console.warn(
        `Webmaster user "${this.commonConfigService.webmasterUsername}" not found, creating...`
      );
      const hashedPassword = await bcrypt.hash(
        this.commonConfigService.webmasterPassword,
        10
      );
      const user = this.userRepo.create({
        phone: '9999999999',
        name: 'Webmaster',
        email: this.commonConfigService.webmasterUsername,
        password: hashedPassword,
      });
      const webmasterRole = await this.rolesService.findByName('super-admin');

      if (!webmasterRole) {
        throw new NotFoundException('Super Admin role not found');
      }

      user.roles = [webmasterRole];
      await this.userRepo.save(user);
    }
  }

  async create(dto: CreateUserDto): Promise<User> {
    const { phone, name, roleIds, password, organizationId, email } = dto;

    if (phone && (await this.findByPhone(phone))) {
      throw new ConflictException(`User with phone ${phone} already exists`);
    }

    const organization = organizationId
      ? await this.organizationService.findOne(organizationId)
      : undefined;

    if (organizationId && !organization) {
      throw new NotFoundException(
        `Organization with id ${organizationId} not found`
      );
    }

    const payload: Partial<User> = {
      phone: phone?.trim() || '',
      name: name?.trim() || '',
      email: email?.trim() || '',
      password,
      organization,
    };

    const user = this.userRepo.create(payload);

    if (roleIds && roleIds.length) {
      const assignedRoles = await this.rolesService.findByIds(roleIds);
      if (assignedRoles.length !== roleIds.length) {
        throw new NotFoundException('One or more role IDs not found');
      }
      user.roles = assignedRoles;
    } else {
      const userRole = await this.rolesService.findByName('user');
      user.roles = userRole ? [userRole] : [];
    }

    return await this.userRepo.save(user);
  }

  findAll(): Promise<User[]> {
    return this.userRepo.find({
      relations: ['roles', 'organization'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['roles', 'organization', 'roles.permissions'],
    });
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    return user;
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { phone } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }
}
