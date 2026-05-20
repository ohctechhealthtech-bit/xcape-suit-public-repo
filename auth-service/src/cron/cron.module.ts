import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from '../database/database.module';
import { SessionCleanupService } from './session-cleanup.service';
import { AppointmentReminderService } from '../appointments/appointment-reminder.service';
import { AppointmentsModule } from '../appointments/appointments.module';

@Module({
  imports: [ScheduleModule.forRoot(), DatabaseModule, AppointmentsModule],
  providers: [SessionCleanupService, AppointmentReminderService],
})
export class CronModule {}
