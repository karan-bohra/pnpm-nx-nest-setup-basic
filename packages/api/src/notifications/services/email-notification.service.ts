/* eslint-disable @typescript-eslint/no-explicit-any */
// src/notification/services/email-notification.service.ts
import { SESClient, SendTemplatedEmailCommand } from '@aws-sdk/client-ses';
import { Injectable, Logger } from '@nestjs/common';
import { EmailTemplateKey } from '@splitwise-platform/platform-types';
import { CommonConfigService } from '../../app/config/common-config.service';
import { EmailTemplatesService } from './email-templates.service';

export type EmailAddress = string;

@Injectable()
export class EmailNotificationService {
  private readonly logger = new Logger(EmailNotificationService.name);
  private readonly sesClient: SESClient;
  private readonly fromEmail: string;

  constructor(
    private readonly commonConfigService: CommonConfigService,
    private readonly templatesService: EmailTemplatesService
  ) {
    this.fromEmail = this.commonConfigService.awsSesDefaultEmail;
    this.sesClient = new SESClient({
      region: this.commonConfigService.awsRegion,
      credentials: {
        accessKeyId: this.commonConfigService.awsAccessKeyId,
        secretAccessKey: this.commonConfigService.awsSecretAccessKey,
      },
    });
  }

  /**
   * Core templated sender based on template KEY => DB => SES.
   */
  async sendTemplatedEmail(opts: {
    templateKey: EmailTemplateKey;
    to: EmailAddress | EmailAddress[];
    templateData: Record<string, any>;
    replyTo?: EmailAddress | EmailAddress[];
  }): Promise<void> {
    const tpl = await this.templatesService.findByKeyOrThrow(opts.templateKey);
    const toAddresses = Array.isArray(opts.to) ? opts.to : [opts.to];
    const replyTo = opts.replyTo
      ? Array.isArray(opts.replyTo)
        ? opts.replyTo
        : [opts.replyTo]
      : undefined;

    const command = new SendTemplatedEmailCommand({
      Source: this.fromEmail,
      Destination: { ToAddresses: toAddresses },
      ReplyToAddresses: replyTo,
      Template: tpl.sesName,
      TemplateData: JSON.stringify(opts.templateData),
    });

    try {
      const result = await this.sesClient.send(command);
      this.logger.log(
        `Sent templated email "${tpl.sesName}" to=${toAddresses.join(
          ', '
        )} messageId=${(result as any).MessageId ?? 'n/a'}`
      );
    } catch (err) {
      this.logger.error(
        `Failed to send templated email "${tpl.sesName}" to=${toAddresses.join(
          ', '
        )}: ${String(err)}`,
        (err as Error).stack
      );
      throw err;
    }
  }

  // Convenience wrappers:

  async sendEmailVerificationEmail(params: {
    to: EmailAddress;
    userName?: string;
    verificationLink: string;
  }): Promise<void> {
    return this.sendTemplatedEmail({
      templateKey: EmailTemplateKey.EMAIL_VERIFICATION,
      to: params.to,
      templateData: {
        userName: params.userName || 'there',
        verificationLink: params.verificationLink,
      },
    });
  }

  async sendPasswordResetEmail(params: {
    to: EmailAddress;
    userName?: string;
    resetLink: string;
  }): Promise<void> {
    return this.sendTemplatedEmail({
      templateKey: EmailTemplateKey.PASSWORD_RESET,
      to: params.to,
      templateData: {
        userName: params.userName || 'there',
        resetLink: params.resetLink,
      },
    });
  }

  async sendOrgInviteEmail(params: {
    to: EmailAddress;
    inviterName?: string;
    orgName: string;
    inviteLink: string;
  }): Promise<void> {
    return this.sendTemplatedEmail({
      templateKey: EmailTemplateKey.ORG_INVITE,
      to: params.to,
      templateData: {
        inviterName: params.inviterName || 'Someone',
        orgName: params.orgName,
        inviteLink: params.inviteLink,
      },
    });
  }
}
