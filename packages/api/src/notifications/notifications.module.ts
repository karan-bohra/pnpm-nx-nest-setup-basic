import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonConfigService } from '../app/config/common-config.service';
import { EmailTemplate } from './entities/email-template.entity';
import { NotificationsController } from './notifications.controller';
import { EmailNotificationService } from './services/email-notification.service';
import { EmailTemplatesService } from './services/email-templates.service';
import { NotificationsService } from './services/notifications.service';
import { SesTemplateSyncService } from './services/ses-template-sync.service';

const commonConfigService = new CommonConfigService(process.env);

@Module({
  imports: [TypeOrmModule.forFeature([EmailTemplate])],
  providers: [
    {
      provide: CommonConfigService,
      useFactory: () => commonConfigService,
    },
    NotificationsService,
    EmailTemplatesService,
    EmailNotificationService,
    SesTemplateSyncService,
  ],
  controllers: [NotificationsController],
  exports: [EmailNotificationService, EmailTemplatesService],
})
export class NotificationsModule {}
