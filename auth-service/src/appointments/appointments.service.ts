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
  MeetingPlatformFactory,
  type MeetingPlatform,
} from './platforms/meeting-platform.factory';
import {
  appointmentNotificationHtml,
  appointmentNotificationText,
} from '../email/templates/appointment-notification';
import {
  appointmentCancellationHtml,
  appointmentCancellationText,
} from '../email/templates/appointment-cancellation';
import {
  appointmentReminderHtml,
  appointmentReminderText,
} from '../email/templates/appointment-reminder';

function formatDateInTimezone(isoDate: string, timezone: string): string {
  const date = new Date(isoDate);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  });
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours} hr`;
  return `${hours} hr ${remaining} min`;
}

function getTimeUntilLabel(minutes: number): string {
  if (minutes >= 1440) return '1 day';
  if (minutes >= 60) return `${Math.round(minutes / 60)} hour${minutes >= 120 ? 's' : ''}`;
  return `${minutes} minutes`;
}

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);
  private readonly emailSender: EmailSender;

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
    private readonly configService: ConfigService,
    private readonly meetingPlatformFactory: MeetingPlatformFactory,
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

  async createMeeting(
    platform: MeetingPlatform,
    params: {
      topic: string;
      startTime: string;
      durationMinutes: number;
      timezone: string;
    },
  ) {
    return this.meetingPlatformFactory.createMeeting(platform, params);
  }

  async sendAppointmentNotification(
    professionalId: string,
    clientId: string,
    params: {
      title: string;
      platform: string;
      meetingLink?: string;
      scheduledAt: string;
      durationMinutes: number;
      professionalTimezone: string;
      clientTimezone: string;
      agenda?: string;
      notes?: string;
      appointmentId?: string;
    },
  ) {
    const clientUser = await this.getUserInfo(clientId);
    if (!clientUser) throw new NotFoundException('Client user not found');

    const professionalUser = await this.getUserInfo(professionalId);
    if (!professionalUser)
      throw new NotFoundException('Professional user not found');

    const professionalName = professionalUser.name || 'Your advisor';
    const clientName = clientUser.name || 'Client';
    const clientFirstName = clientUser.name?.split(' ')[0] || 'there';
    const professionalFirstName =
      professionalUser.name?.split(' ')[0] || 'there';
    const duration = formatDuration(params.durationMinutes);

    // Build appointments URL for professional manage links
    const redirectUrl = this.configService.get<string>(
      'XCAPE_ADVISOR_APP_REDIRECT_URL',
    );
    const basePath = params.appointmentId
      ? `/appointments?action=reschedule&id=${params.appointmentId}`
      : '/appointments';
    const appointmentsUrl = redirectUrl
      ? redirectUrl.replace(/\/api\/auth\/callback$/, basePath)
      : null;
    const profTime = formatDateInTimezone(
      params.scheduledAt,
      params.professionalTimezone,
    );
    const clientTime = formatDateInTimezone(
      params.scheduledAt,
      params.clientTimezone,
    );

    // Send to client
    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `Meeting Scheduled: ${params.title}`,
        html: appointmentNotificationHtml({
          recipientFirstName: clientFirstName,
          otherPartyName: professionalName,
          title: params.title,
          platform: params.platform,
          meetingLink: params.meetingLink || null,
          recipientTime: clientTime,
          otherPartyTime: profTime,
          recipientTimezone: params.clientTimezone,
          otherPartyTimezone: params.professionalTimezone,
          duration,
          agenda: params.agenda || null,
          notes: params.notes || null,
          recipientRole: 'client',
          scheduledAtISO: params.scheduledAt,
          durationMinutes: params.durationMinutes,
          appointmentsUrl: null,
        }),
        text: appointmentNotificationText({
          recipientFirstName: clientFirstName,
          otherPartyName: professionalName,
          title: params.title,
          platform: params.platform,
          meetingLink: params.meetingLink || null,
          recipientTime: clientTime,
          otherPartyTime: profTime,
          recipientTimezone: params.clientTimezone,
          otherPartyTimezone: params.professionalTimezone,
          duration,
          agenda: params.agenda || null,
          notes: params.notes || null,
          recipientRole: 'client',
          scheduledAtISO: params.scheduledAt,
          durationMinutes: params.durationMinutes,
          appointmentsUrl: null,
        }),
      });
      this.logger.log(
        `Appointment notification sent to client ${clientUser.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send appointment notification to client ${clientUser.email}`,
        error,
      );
    }

    // Send to professional
    try {
      await this.emailSender.send({
        to: professionalUser.email,
        subject: `Meeting Scheduled: ${params.title}`,
        html: appointmentNotificationHtml({
          recipientFirstName: professionalFirstName,
          otherPartyName: clientName,
          title: params.title,
          platform: params.platform,
          meetingLink: params.meetingLink || null,
          recipientTime: profTime,
          otherPartyTime: clientTime,
          recipientTimezone: params.professionalTimezone,
          otherPartyTimezone: params.clientTimezone,
          duration,
          agenda: params.agenda || null,
          notes: params.notes || null,
          recipientRole: 'professional',
          scheduledAtISO: params.scheduledAt,
          durationMinutes: params.durationMinutes,
          appointmentsUrl,
        }),
        text: appointmentNotificationText({
          recipientFirstName: professionalFirstName,
          otherPartyName: clientName,
          title: params.title,
          platform: params.platform,
          meetingLink: params.meetingLink || null,
          recipientTime: profTime,
          otherPartyTime: clientTime,
          recipientTimezone: params.professionalTimezone,
          otherPartyTimezone: params.clientTimezone,
          duration,
          agenda: params.agenda || null,
          notes: params.notes || null,
          recipientRole: 'professional',
          scheduledAtISO: params.scheduledAt,
          durationMinutes: params.durationMinutes,
          appointmentsUrl,
        }),
      });
      this.logger.log(
        `Appointment notification sent to professional ${professionalUser.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send appointment notification to professional ${professionalUser.email}`,
        error,
      );
    }

    return { success: true };
  }

  async sendCancellationNotification(
    professionalId: string,
    clientId: string,
    params: {
      title: string;
      scheduledAt: string;
      professionalTimezone: string;
      clientTimezone: string;
      cancellationReason?: string;
    },
  ) {
    const clientUser = await this.getUserInfo(clientId);
    if (!clientUser) throw new NotFoundException('Client user not found');

    const professionalUser = await this.getUserInfo(professionalId);
    if (!professionalUser)
      throw new NotFoundException('Professional user not found');

    const professionalName = professionalUser.name || 'Your advisor';
    const clientName = clientUser.name || 'Client';

    // Send to client
    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `Meeting Cancelled: ${params.title}`,
        html: appointmentCancellationHtml({
          recipientFirstName: clientUser.name?.split(' ')[0] || 'there',
          otherPartyName: professionalName,
          title: params.title,
          scheduledTime: formatDateInTimezone(
            params.scheduledAt,
            params.clientTimezone,
          ),
          scheduledTimezone: params.clientTimezone,
          cancellationReason: params.cancellationReason || null,
        }),
        text: appointmentCancellationText({
          recipientFirstName: clientUser.name?.split(' ')[0] || 'there',
          otherPartyName: professionalName,
          title: params.title,
          scheduledTime: formatDateInTimezone(
            params.scheduledAt,
            params.clientTimezone,
          ),
          scheduledTimezone: params.clientTimezone,
          cancellationReason: params.cancellationReason || null,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send cancellation email to client ${clientUser.email}`,
        error,
      );
    }

    // Send to professional
    try {
      await this.emailSender.send({
        to: professionalUser.email,
        subject: `Meeting Cancelled: ${params.title}`,
        html: appointmentCancellationHtml({
          recipientFirstName:
            professionalUser.name?.split(' ')[0] || 'there',
          otherPartyName: clientName,
          title: params.title,
          scheduledTime: formatDateInTimezone(
            params.scheduledAt,
            params.professionalTimezone,
          ),
          scheduledTimezone: params.professionalTimezone,
          cancellationReason: params.cancellationReason || null,
        }),
        text: appointmentCancellationText({
          recipientFirstName:
            professionalUser.name?.split(' ')[0] || 'there',
          otherPartyName: clientName,
          title: params.title,
          scheduledTime: formatDateInTimezone(
            params.scheduledAt,
            params.professionalTimezone,
          ),
          scheduledTimezone: params.professionalTimezone,
          cancellationReason: params.cancellationReason || null,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send cancellation email to professional ${professionalUser.email}`,
        error,
      );
    }

    return { success: true };
  }

  async sendAppointmentReminder(
    appointmentData: {
      professionalId: string;
      clientId: string;
      title: string;
      platform: string;
      meetingLink: string | null;
      scheduledAt: Date;
      durationMinutes: number;
      professionalTimezone: string;
      clientTimezone: string;
      agenda: string | null;
    },
    minutesBefore: number,
  ) {
    const clientUser = await this.getUserInfo(appointmentData.clientId);
    const professionalUser = await this.getUserInfo(
      appointmentData.professionalId,
    );

    if (!clientUser || !professionalUser) return;

    const timeUntil = getTimeUntilLabel(minutesBefore);
    const duration = formatDuration(appointmentData.durationMinutes);
    const scheduledAtIso = appointmentData.scheduledAt.toISOString();

    // Send to professional
    try {
      await this.emailSender.send({
        to: professionalUser.email,
        subject: `Reminder: ${appointmentData.title} in ${timeUntil}`,
        html: appointmentReminderHtml({
          recipientFirstName:
            professionalUser.name?.split(' ')[0] || 'there',
          otherPartyName: clientUser.name || 'Client',
          title: appointmentData.title,
          timeUntil,
          platform: appointmentData.platform,
          meetingLink: appointmentData.meetingLink,
          recipientTime: formatDateInTimezone(
            scheduledAtIso,
            appointmentData.professionalTimezone,
          ),
          recipientTimezone: appointmentData.professionalTimezone,
          duration,
          scheduledAtISO: scheduledAtIso,
          durationMinutes: appointmentData.durationMinutes,
          agenda: appointmentData.agenda,
          meetingLocation: appointmentData.meetingLink,
        }),
        text: appointmentReminderText({
          recipientFirstName:
            professionalUser.name?.split(' ')[0] || 'there',
          otherPartyName: clientUser.name || 'Client',
          title: appointmentData.title,
          timeUntil,
          platform: appointmentData.platform,
          meetingLink: appointmentData.meetingLink,
          recipientTime: formatDateInTimezone(
            scheduledAtIso,
            appointmentData.professionalTimezone,
          ),
          recipientTimezone: appointmentData.professionalTimezone,
          duration,
          scheduledAtISO: scheduledAtIso,
          durationMinutes: appointmentData.durationMinutes,
          agenda: appointmentData.agenda,
          meetingLocation: appointmentData.meetingLink,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send reminder to professional ${professionalUser.email}`,
        error,
      );
    }

    // Send to client
    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `Reminder: ${appointmentData.title} in ${timeUntil}`,
        html: appointmentReminderHtml({
          recipientFirstName: clientUser.name?.split(' ')[0] || 'there',
          otherPartyName: professionalUser.name || 'Your advisor',
          title: appointmentData.title,
          timeUntil,
          platform: appointmentData.platform,
          meetingLink: appointmentData.meetingLink,
          recipientTime: formatDateInTimezone(
            scheduledAtIso,
            appointmentData.clientTimezone,
          ),
          recipientTimezone: appointmentData.clientTimezone,
          duration,
          scheduledAtISO: scheduledAtIso,
          durationMinutes: appointmentData.durationMinutes,
          agenda: appointmentData.agenda,
          meetingLocation: appointmentData.meetingLink,
        }),
        text: appointmentReminderText({
          recipientFirstName: clientUser.name?.split(' ')[0] || 'there',
          otherPartyName: professionalUser.name || 'Your advisor',
          title: appointmentData.title,
          timeUntil,
          platform: appointmentData.platform,
          meetingLink: appointmentData.meetingLink,
          recipientTime: formatDateInTimezone(
            scheduledAtIso,
            appointmentData.clientTimezone,
          ),
          recipientTimezone: appointmentData.clientTimezone,
          duration,
          scheduledAtISO: scheduledAtIso,
          durationMinutes: appointmentData.durationMinutes,
          agenda: appointmentData.agenda,
          meetingLocation: appointmentData.meetingLink,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send reminder to client ${clientUser.email}`,
        error,
      );
    }
  }
}
