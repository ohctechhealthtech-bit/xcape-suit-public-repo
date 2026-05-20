import { ConfigService } from '@nestjs/config';
import { EmailSender } from './email-sender.interface';
import { ResendEmailSender } from './resend.sender';
import { SesEmailSender } from './ses.sender';

export function createEmailSender(config: ConfigService): EmailSender {
  const senderType = config.get<string>('SENDER_TYPE', 'resend');
  const fromAddress = config.getOrThrow<string>('EMAIL_FROM_ADDRESS');

  if (senderType === 'aws') {
    return new SesEmailSender(
      fromAddress,
      config.get<string>('AWS_REGION'),
      config.get<string>('AWS_ACCESS_KEY_ID'),
      config.get<string>('AWS_SECRET_ACCESS_KEY'),
    );
  }

  return new ResendEmailSender(
    config.getOrThrow<string>('RESEND_API_KEY'),
    fromAddress,
  );
}
