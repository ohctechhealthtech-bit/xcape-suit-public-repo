import {
  Controller,
  Post,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { ClientIdGuard } from '../auth/guards/client-id.guard';
import { TokenUserId } from '../auth/guards/token-user-id.decorator';
import { AppointmentsService } from './appointments.service';
import {
  CreateMeetingDto,
  SendAppointmentNotificationDto,
  SendCancellationNotificationDto,
} from './dto/create-meeting.dto';
import type { MeetingPlatform } from './platforms/meeting-platform.factory';

@AllowAnonymous()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly service: AppointmentsService) {}

  @Post('create-meeting')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async createMeeting(
    @TokenUserId() _professionalId: string,
    @Body() dto: CreateMeetingDto,
  ) {
    return this.service.createMeeting(dto.platform as MeetingPlatform, {
      topic: dto.topic,
      startTime: dto.startTime,
      durationMinutes: dto.durationMinutes,
      timezone: dto.timezone,
    });
  }

  @Post('clients/:clientId/notify')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async sendNotification(
    @TokenUserId() professionalId: string,
    @Param('clientId') clientId: string,
    @Body() dto: SendAppointmentNotificationDto,
  ) {
    return this.service.sendAppointmentNotification(professionalId, clientId, {
      title: dto.title,
      platform: dto.platform,
      meetingLink: dto.meetingLink,
      scheduledAt: dto.scheduledAt,
      durationMinutes: dto.durationMinutes,
      professionalTimezone: dto.professionalTimezone,
      clientTimezone: dto.clientTimezone,
      agenda: dto.agenda,
      notes: dto.notes,
      appointmentId: dto.appointmentId,
    });
  }

  @Post('professionals/:professionalId/notify')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async sendNotificationFromClient(
    @TokenUserId() clientId: string,
    @Param('professionalId') professionalId: string,
    @Body() dto: SendAppointmentNotificationDto,
  ) {
    return this.service.sendAppointmentNotification(professionalId, clientId, {
      title: dto.title,
      platform: dto.platform,
      meetingLink: dto.meetingLink,
      scheduledAt: dto.scheduledAt,
      durationMinutes: dto.durationMinutes,
      professionalTimezone: dto.professionalTimezone,
      clientTimezone: dto.clientTimezone,
      agenda: dto.agenda,
      notes: dto.notes,
      appointmentId: dto.appointmentId,
    });
  }

  @Post('clients/:clientId/cancel-notify')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async sendCancellationNotification(
    @TokenUserId() professionalId: string,
    @Param('clientId') clientId: string,
    @Body() dto: SendCancellationNotificationDto,
  ) {
    return this.service.sendCancellationNotification(
      professionalId,
      clientId,
      {
        title: dto.title,
        scheduledAt: dto.scheduledAt,
        professionalTimezone: dto.professionalTimezone,
        clientTimezone: dto.clientTimezone,
        cancellationReason: dto.cancellationReason,
      },
    );
  }
}
