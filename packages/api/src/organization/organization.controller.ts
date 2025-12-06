// packages/api/src/organizations/organizations.controller.ts
import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationService } from './services/organization.service';

@Controller('organization')
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Post()
  async createOrganization(@Body() dto: CreateOrganizationDto) {
    return this.orgService.create(dto);
  }

  @Patch(':code')
  async updateOrganization(
    @Param('code') code: string,
    @Body() dto: UpdateOrganizationDto
  ) {
    return this.orgService.update(code, dto);
  }
}
