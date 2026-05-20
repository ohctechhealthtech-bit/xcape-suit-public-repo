import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database-connection';
import { user } from '../auth/schema';
import { createEmailSender, type EmailSender } from '../email';
import {
  ticketNotificationHtml,
  ticketNotificationText,
} from '../email/templates/ticket-notification';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);
  private readonly emailSender: EmailSender;

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
    private readonly configService: ConfigService,
  ) {
    this.emailSender = createEmailSender(configService);
  }

  private async getUserInfo(
    userId: string,
  ): Promise<{ email: string; name: string | null } | null> {
    const [result] = await this.db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    return result ?? null;
  }

  async sendTicketNotification(
    professionalId: string,
    clientId: string,
    params: {
      ticketNumber: string;
      subject: string;
      severity: string;
      description: string;
    },
  ) {
    const clientUser = await this.getUserInfo(clientId);
    if (!clientUser) {
      throw new NotFoundException('Client user not found');
    }

    const professionalUser = await this.getUserInfo(professionalId);
    const professionalName = professionalUser?.name || 'Your advisor';
    const clientFirstName = clientUser.name?.split(' ')[0] || 'there';

    const redirectUrl =
      this.configService.get<string>('RENONCE_RIGHTS_APP_REDIRECT_URL') ||
      'http://localhost:3002/api/auth/callback';
    const appUrl = redirectUrl
      .replace(/\/api\/auth\/callback$/, '')
      .replace(/\/$/, '');
    const ticketsUrl = `${appUrl}/dashboard/tickets`;

    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `New query from ${professionalName}: ${params.ticketNumber}`,
        html: ticketNotificationHtml({
          clientFirstName,
          professionalName,
          ticketNumber: params.ticketNumber,
          subject: params.subject,
          severity: params.severity,
          description: params.description,
          ticketsUrl,
        }),
        text: ticketNotificationText({
          clientFirstName,
          professionalName,
          ticketNumber: params.ticketNumber,
          subject: params.subject,
          severity: params.severity,
          description: params.description,
          ticketsUrl,
        }),
      });

      this.logger.log(
        `Ticket notification email sent to ${clientUser.email} for ticket ${params.ticketNumber}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send ticket notification to ${clientUser.email}`,
        error,
      );
      throw error;
    }

    return { success: true };
  }
}
