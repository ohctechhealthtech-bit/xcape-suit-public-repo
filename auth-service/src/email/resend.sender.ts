import { Resend } from 'resend';
import { EmailSender, SendEmailParams } from './email-sender.interface';

export class ResendEmailSender implements EmailSender {
  private readonly client: Resend;

  constructor(
    apiKey: string,
    private readonly from: string,
  ) {
    if (!apiKey) {
      throw new Error(
        'RESEND_API_KEY is required when SENDER_TYPE is "resend"',
      );
    }
    this.client = new Resend(apiKey);
  }

  async send(params: SendEmailParams): Promise<void> {
    const { data, error } = await this.client.emails.send({
      from: this.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    if (error) {
      console.error('Resend error details:', JSON.stringify(error));
      throw new Error(`Resend email failed: ${error.name} - ${error.message}`);
    }

    console.log('Email sent successfully, id:', data?.id);
  }
}
