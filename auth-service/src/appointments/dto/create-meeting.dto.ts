import { IsString, IsIn, IsNumber, IsOptional } from 'class-validator';

export class CreateMeetingDto {
  @IsString()
  @IsIn(['zoom'])
  platform: string;

  @IsString()
  topic: string;

  @IsString()
  startTime: string;

  @IsNumber()
  durationMinutes: number;

  @IsString()
  timezone: string;
}

export class SendAppointmentNotificationDto {
  @IsString()
  title: string;

  @IsString()
  platform: string;

  @IsString()
  @IsOptional()
  meetingLink?: string;

  @IsString()
  scheduledAt: string;

  @IsNumber()
  durationMinutes: number;

  @IsString()
  professionalTimezone: string;

  @IsString()
  clientTimezone: string;

  @IsString()
  @IsOptional()
  agenda?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  appointmentId?: string;
}

export class SendCancellationNotificationDto {
  @IsString()
  title: string;

  @IsString()
  scheduledAt: string;

  @IsString()
  professionalTimezone: string;

  @IsString()
  clientTimezone: string;

  @IsString()
  @IsOptional()
  cancellationReason?: string;
}
