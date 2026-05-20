import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';
import { MeetingPlatformFactory } from './platforms/meeting-platform.factory';
import { ZoomService } from './platforms/zoom.service';

@Module({
  imports: [DatabaseModule],
  controllers: [AppointmentsController],
  providers: [
    AppointmentsService,
    MeetingPlatformFactory,
    ZoomService,
  ],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
