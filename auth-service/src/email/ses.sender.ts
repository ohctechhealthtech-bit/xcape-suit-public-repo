import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { EmailSender, SendEmailParams } from './email-sender.interface';

export class SesEmailSender implements EmailSender {
  private readonly client: SESClient;

  constructor(
    private readonly from: string,
    region?: string,
    accessKeyId?: string,
    secretAccessKey?: string,
  ) {
    const config: ConstructorParameters<typeof SESClient>[0] = {
      region: region || 'us-east-1',
    };

    if (accessKeyId && secretAccessKey) {
      config.credentials = { accessKeyId, secretAccessKey };
    }

    this.client = new SESClient(config);
  }

  async send(params: SendEmailParams): Promise<void> {
    const command = new SendEmailCommand({
      Source: this.from,
      Destination: { ToAddresses: [params.to] },
      Message: {
        Subject: { Data: params.subject },
        Body: {
          Html: { Data: params.html },
          ...(params.text && { Text: { Data: params.text } }),
        },
      },
    });

    await this.client.send(command);
  }
}
