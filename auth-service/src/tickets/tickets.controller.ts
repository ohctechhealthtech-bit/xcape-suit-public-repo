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
import { TicketsService } from './tickets.service';
import { SendTicketNotificationDto } from './dto/send-ticket-notification.dto';

@AllowAnonymous()
@Controller('tickets')
export class TicketsController {
  constructor(private readonly service: TicketsService) {}

  @Post('clients/:clientId/notify')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async sendTicketNotification(
    @TokenUserId() professionalId: string,
    @Param('clientId') clientId: string,
    @Body() dto: SendTicketNotificationDto,
  ) {
    return this.service.sendTicketNotification(professionalId, clientId, {
      ticketNumber: dto.ticketNumber,
      subject: dto.subject,
      severity: dto.severity,
      description: dto.description,
    });
  }
}
