import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import status from "http-status";
import { envConfig } from "@/config/env";
import { isDevEnvironment, isStaging } from "@/config/environment";
import { ERROR_CODES } from "@/constants/error-codes";
import { AppError } from "@/helpers/app-error";
import type {
  IEmailProvider,
  ISendEmailParams,
} from "@/providers/email/utils/email.types";

export class AwsSesProvider implements IEmailProvider {
  private static instance: AwsSesProvider | null = null;
  private ses: SESClient | null = null;

  private constructor() {}

  public static getInstance(): AwsSesProvider {
    if (!AwsSesProvider.instance) {
      AwsSesProvider.instance = new AwsSesProvider();
    }
    return AwsSesProvider.instance;
  }

  private getClient(): SESClient {
    if (!this.ses) {
      this.ses = new SESClient({
        region: envConfig.AWS_REGION,
        credentials: {
          accessKeyId:
            envConfig.AWS_USER_KEY ?? envConfig.AWS_ACCESS_KEY_ID ?? "",
          secretAccessKey:
            envConfig.AWS_USER_SECRET ?? envConfig.AWS_SECRET_ACCESS_KEY ?? "",
        },
      });
    }
    return this.ses;
  }

  private getSenderEmail(): string | undefined {
    return envConfig.SES_SENDER_EMAIL ?? envConfig.FROM_EMAIL;
  }

  public async sendEmail(params: ISendEmailParams): Promise<void> {
    const { to, cc, bcc } = this.resolveRecipients(params);
    const senderEmail = this.getSenderEmail();

    const source =
      isDevEnvironment() || isStaging()
        ? senderEmail
        : (params.from ?? senderEmail);

    if (!source) {
      throw new AppError(
        "SES sender email is not configured (set SES_SENDER_EMAIL or FROM_EMAIL).",
        status.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR,
      );
    }

    const command = new SendEmailCommand({
      Source: source,
      Destination: {
        ToAddresses: to,
        ...(cc && { CcAddresses: cc }),
        ...(bcc && { BccAddresses: bcc }),
      },
      ...(params.replyTo && { ReplyToAddresses: [params.replyTo] }),
      Message: {
        Subject: { Charset: "UTF-8", Data: params.subject },
        Body: {
          ...(params.html && {
            Html: { Charset: "UTF-8", Data: params.html },
          }),
          ...(params.text && {
            Text: { Charset: "UTF-8", Data: params.text },
          }),
        },
      },
    });

    await this.getClient().send(command);
  }

  // ===========================================================================
  // Helpers
  // ===========================================================================

  private resolveRecipients(params: {
    to: string | string[];
    cc?: string | string[];
    bcc?: string | string[];
  }) {
    // Only development redirects to the test inbox. Staging and production
    // email the real recipient; in the SES sandbox only verified addresses
    // receive it.
    const redirectToTestInbox = isDevEnvironment();
    const testEmail = envConfig.SES_TEST_EMAIL;

    if (redirectToTestInbox && !testEmail) {
      throw new AppError(
        "SES_TEST_EMAIL is required in development when using AwsSesProvider.",
        status.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR,
      );
    }

    const to = redirectToTestInbox
      ? [testEmail as string]
      : Array.isArray(params.to)
        ? params.to
        : [params.to];

    return {
      to,
      // cc and bcc are real addresses too, so they are dropped with the redirect
      cc:
        !redirectToTestInbox && params.cc
          ? Array.isArray(params.cc)
            ? params.cc
            : [params.cc]
          : undefined,
      bcc:
        !redirectToTestInbox && params.bcc
          ? Array.isArray(params.bcc)
            ? params.bcc
            : [params.bcc]
          : undefined,
    };
  }
}
