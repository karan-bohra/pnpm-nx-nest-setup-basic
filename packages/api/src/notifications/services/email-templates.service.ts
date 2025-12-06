// src/notification/services/email-templates.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEmailTemplateDto } from '../dto/create-email-template.dto';
import { EmailTemplate } from '../entities/email-template.entity';
import { SesTemplateSyncService } from './ses-template-sync.service';

@Injectable()
export class EmailTemplatesService {
  constructor(
    @InjectRepository(EmailTemplate)
    private readonly templateRepo: Repository<EmailTemplate>,
    private readonly sesSyncService: SesTemplateSyncService
  ) {}

  async findByKeyOrThrow(key: string): Promise<EmailTemplate> {
    const tpl = await this.templateRepo.findOne({
      where: { key, isActive: true },
    });
    if (!tpl) {
      throw new NotFoundException(`Email template not found for key=${key}`);
    }
    return tpl;
  }

  async create(dto: CreateEmailTemplateDto): Promise<EmailTemplate> {
    const existing = await this.templateRepo.findOne({
      where: { key: dto.key, sesName: dto.sesName },
    });

    if (existing) {
      throw new BadRequestException(
        `Email template already exists with key=${dto.key} and sesName=${dto.sesName}`
      );
    }

    const entity = this.templateRepo.create(dto);

    const saved = await this.templateRepo.save(entity);
    // Immediately sync this new template to SES
    await this.sesSyncService.syncTemplate(saved);
    return saved;
  }

  async update(
    key: string,
    partial: Partial<EmailTemplate>
  ): Promise<EmailTemplate> {
    const tpl = await this.findByKeyOrThrow(key);
    Object.assign(tpl, partial);
    const saved = await this.templateRepo.save(tpl);
    await this.sesSyncService.syncTemplate(saved);
    return saved;
  }

  async findAll(): Promise<EmailTemplate[]> {
    return this.templateRepo.find();
  }
}
