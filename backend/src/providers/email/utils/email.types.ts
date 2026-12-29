export interface EmailAttachment {
  filename?: string;
  content?: string | Buffer;
  contentType?: string;
  path?: string;
}

export interface ISendEmailParams {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  from?: string;
  replyTo?: string;
  subject: string;
  html?: string;
  text?: string;
  attachments?: EmailAttachment[];
}

export type EmailSendOptions = ISendEmailParams;

export interface IEmailProvider {
  sendEmail(params: ISendEmailParams): Promise<void>;
}
