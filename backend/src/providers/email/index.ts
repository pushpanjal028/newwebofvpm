import { envConfig } from "@/config/env";
import { NodemailerProvider } from "@/providers/email/nodemailer.provider";
import { AwsSesProvider } from "@/providers/email/ses.provider";
import {
  EMAIL_PROVIDER,
  type EmailProviderType,
} from "@/providers/email/utils/email.enum";
import type {
  IEmailProvider,
  ISendEmailParams,
} from "@/providers/email/utils/email.types";

export type {
  EmailAttachment,
  EmailSendOptions,
  IEmailProvider,
  ISendEmailParams,
} from "@/providers/email/utils/email.types";
export {
  EMAIL_PROVIDER,
  type EmailProviderType,
} from "@/providers/email/utils/email.enum";

export class EmailService {
  private readonly provider: IEmailProvider;

  constructor(emailProviderType: EmailProviderType = envConfig.EMAIL_PROVIDER) {
    this.provider = createEmailProvider(emailProviderType);
  }

  public sendEmail(params: ISendEmailParams): Promise<void> {
    return this.provider.sendEmail(params);
  }

  // Compatibility alias for existing callers using sendMail(...)
  public sendMail(params: ISendEmailParams): Promise<void> {
    return this.provider.sendEmail(params);
  }
}

function createEmailProvider(
  emailProviderType: EmailProviderType,
): IEmailProvider {
  switch (emailProviderType) {
    case EMAIL_PROVIDER.NODEMAILER:
      return NodemailerProvider.getInstance();
    case EMAIL_PROVIDER.AWS:
      return AwsSesProvider.getInstance();
    default:
      throw new Error(`Invalid email provider: ${String(emailProviderType)}`);
  }
}

export const emailService = new EmailService();
export const emailProvider = emailService;
