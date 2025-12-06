// src/notification/notifications.controller.ts
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { EmailTemplateKey } from '@splitwise-platform/platform-types';
import { CreateEmailTemplateDto } from './dto/create-email-template.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { UpdateEmailTemplateDto } from './dto/update-email-template.dto';
import { EmailTemplate } from './entities/email-template.entity';
import { EmailNotificationService } from './services/email-notification.service';
import { EmailTemplatesService } from './services/email-templates.service';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly templatesService: EmailTemplatesService,
    private readonly emailNotificationService: EmailNotificationService
  ) {}

  // ---------- TEMPLATE CRUD ---------- //

  @Get('templates')
  async listTemplates(): Promise<EmailTemplate[]> {
    return await this.templatesService.findAll();
  }

  @Get('templates/:key')
  async getTemplate(@Param('key') key: string): Promise<EmailTemplate> {
    return this.templatesService.findByKeyOrThrow(key);
  }

  @Post('templates')
  async createTemplate(
    @Body() dto: CreateEmailTemplateDto
  ): Promise<EmailTemplate> {
    return this.templatesService.create(dto);
  }

  @Patch('templates/:key')
  async updateTemplate(
    @Param('key') key: string,
    @Body() dto: UpdateEmailTemplateDto
  ): Promise<EmailTemplate> {
    return this.templatesService.update(key, dto);
  }

  // ---------- SEND TEST EMAIL ---------- //

  @Post('send-email')
  async sendTestEmail(@Body() dto: SendEmailDto): Promise<{ message: string }> {
    const templateData = dto.templateData || {};

    // In real usage, you’d probably have more specific endpoints,
    // but this generic one is handy for testing from Postman.
    await this.emailNotificationService.sendTemplatedEmail({
      templateKey: dto.templateKey as EmailTemplateKey,
      to: dto.to,
      templateData,
      replyTo: dto.replyTo,
    });

    return {
      message: 'Email Sent',
    };
  }
}
