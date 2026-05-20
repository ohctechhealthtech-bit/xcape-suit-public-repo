import { IsString, IsIn } from 'class-validator';

export class SendTicketNotificationDto {
  @IsString()
  ticketNumber: string;

  @IsString()
  subject: string;

  @IsString()
  @IsIn(['low', 'medium', 'high', 'urgent'])
  severity: string;

  @IsString()
  description: string;
}
