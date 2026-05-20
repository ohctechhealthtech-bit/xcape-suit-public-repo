export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailSender {
  send(params: SendEmailParams): Promise<void>;
}

export interface EmailConfig {
  senderType: 'resend' | 'aws';
  fromAddress: string;
  resendApiKey?: string;
  awsRegion?: string;
  awsAccessKeyId?: string;
  awsSecretAccessKey?: string;
}
