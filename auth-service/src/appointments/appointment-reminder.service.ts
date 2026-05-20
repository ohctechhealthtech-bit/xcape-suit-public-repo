import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DATABASE_CONNECTION } from '../database/database-connection';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { appointment } from './schema';
import { AppointmentsService } from './appointments.service';

const REMINDER_THRESHOLDS = [1440, 60, 30, 15]; // minutes before meeting

@Injectable()
export class AppointmentReminderService {
  private readonly logger = new Logger(AppointmentReminderService.name);

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: NodePgDatabase,
    private readonly appointmentsService: AppointmentsService,
  ) {}

  @Cron('*/1 * * * *') // every minute
  async handleAppointmentReminders() {
    for (const threshold of REMINDER_THRESHOLDS) {
      try {
        await this.processThreshold(threshold);
      } catch (error) {
        this.logger.error(
          `Failed to process reminder threshold ${threshold}`,
          error,
        );
      }
    }
  }

  private async processThreshold(minutesBefore: number) {
    const now = new Date();
    const targetTime = new Date(now.getTime() + minutesBefore * 60 * 1000);
    const windowStart = new Date(targetTime.getTime() - 60 * 1000); // -1 min
    const windowEnd = new Date(targetTime.getTime() + 60 * 1000); // +1 min
    const thresholdStr = String(minutesBefore);

    // Find appointments within the window that haven't had this reminder sent
    const appointments = await this.db
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.status, 'scheduled'),
          gte(appointment.scheduledAt, windowStart),
          lte(appointment.scheduledAt, windowEnd),
          sql`NOT (${appointment.remindersSent}::jsonb @> ${`"${thresholdStr}"`}::jsonb)`,
        ),
      );

    for (const appt of appointments) {
      try {
        await this.appointmentsService.sendAppointmentReminder(
          {
            professionalId: appt.professionalId,
            clientId: appt.clientId,
            title: appt.title,
            platform: appt.platform,
            meetingLink: appt.meetingLink,
            scheduledAt: appt.scheduledAt,
            durationMinutes: appt.durationMinutes,
            professionalTimezone: appt.professionalTimezone,
            clientTimezone: appt.clientTimezone,
            agenda: appt.agenda,
          },
          minutesBefore,
        );

        // Update remindersSent
        const currentSent: string[] = JSON.parse(appt.remindersSent);
        currentSent.push(thresholdStr);

        await this.db
          .update(appointment)
          .set({ remindersSent: JSON.stringify(currentSent) })
          .where(eq(appointment.id, appt.id));

        this.logger.log(
          `Sent ${minutesBefore}-min reminder for appointment ${appt.id}`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to send reminder for appointment ${appt.id}`,
          error,
        );
      }
    }
  }
}
