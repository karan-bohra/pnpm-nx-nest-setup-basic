// src/notification/services/ses-template-sync.service.ts
import {
  CreateTemplateCommand,
  SESClient,
  UpdateTemplateCommand,
} from '@aws-sdk/client-ses';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CommonConfigService } from '../../app/config/common-config.service';
import { EmailTemplate } from '../entities/email-template.entity';

@Injectable()
export class SesTemplateSyncService implements OnModuleInit {
  private readonly logger = new Logger(SesTemplateSyncService.name);
  private readonly sesClient: SESClient;

  constructor(
    private readonly commonConfigService: CommonConfigService,
    @InjectRepository(EmailTemplate)
    private readonly templateRepo: Repository<EmailTemplate>
  ) {
    this.sesClient = new SESClient({
      region: this.commonConfigService.awsRegion,
      credentials: {
        accessKeyId: this.commonConfigService.awsAccessKeyId,
        secretAccessKey: this.commonConfigService.awsSecretAccessKey,
      },
    });
  }

  async onModuleInit() {
    this.logger.log('Syncing SES email templates from DB on startup...');
    const templates = await this.templateRepo.find({
      where: { isActive: true },
    });

    if (!templates.length) {
      this.logger.warn('No email templates found in DB to sync.');
      return;
    }

    for (const tpl of templates) {
      await this.upsertTemplate(tpl);
    }

    this.logger.log('SES email templates startup sync completed.');
  }

  /**
   * Public helper to sync a single template (used on create/update).
   */
  async syncTemplate(tpl: EmailTemplate): Promise<void> {
    await this.upsertTemplate(tpl);
  }

  private async upsertTemplate(tpl: EmailTemplate): Promise<void> {
    const Template = {
      TemplateName: tpl.sesName,
      SubjectPart: tpl.subject,
      HtmlPart: tpl.html,
      TextPart: tpl.text,
    };

    try {
      await this.sesClient.send(new CreateTemplateCommand({ Template }));
      this.logger.log(`Created SES template: ${tpl.sesName}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const message = String(err.message || err);

      if (
        message.includes('AlreadyExists') ||
        message.includes('already exists')
      ) {
        await this.sesClient.send(new UpdateTemplateCommand({ Template }));
        this.logger.log(`Updated SES template: ${tpl.sesName}`);
      } else {
        this.logger.error(
          `Failed to create/update SES template ${tpl.sesName}: ${message}`
        );
        // Decide: either swallow (just log) or throw to fail admin ops
        throw err;
      }
    }
  }
}
