import nodemailer, { type Transporter } from "nodemailer";
import { envConfig } from "@/config/env";
import type {
  IEmailProvider,
  ISendEmailParams,
} from "@/providers/email/utils/email.types";

export class NodemailerProvider implements IEmailProvider {
  private static instance: NodemailerProvider | null = null;
  private transporter: Transporter | null = null;

  private constructor() {}

  public static getInstance(): NodemailerProvider {
    if (!NodemailerProvider.instance) {
      NodemailerProvider.instance = new NodemailerProvider();
    }
    return NodemailerProvider.instance;
  }

  private getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: envConfig.SMTP_HOST,
        port: envConfig.SMTP_PORT ?? 587,
        secure: false,
        auth: {
          user: envConfig.SMTP_USER,
          pass: envConfig.SMTP_PASS,
        },
      });
    }
    return this.transporter;
  }

  public async sendEmail(params: ISendEmailParams): Promise<void> {
    await this.getTransporter().sendMail({
      ...params,
      from: params.from ?? envConfig.FROM_EMAIL,
    });
  }
}
