import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import {
  AllowAnonymous,
  AuthGuard,
  Session,
} from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ClientIdGuard } from '../auth/guards/client-id.guard';
import { TokenUserId } from '../auth/guards/token-user-id.decorator';
import { ProfessionalInvitationsService } from './professional-invitations.service';
import { CreateProfessionalInvitationDto } from './dto/create-professional-invitation.dto';

@AllowAnonymous()
@Controller('professional-invitations')
export class ProfessionalInvitationsController {
  private readonly logger = new Logger(ProfessionalInvitationsController.name);

  constructor(private readonly service: ProfessionalInvitationsService) {}

  @Post()
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.CREATED)
  async createInvitation(
    @TokenUserId() userId: string,
    @Body() dto: CreateProfessionalInvitationDto,
  ) {
    return this.service.createInvitation(userId, dto);
  }

  @Get()
  @UseGuards(ClientIdGuard)
  async listInvitations(@TokenUserId() userId: string) {
    return this.service.listInvitations(userId);
  }

  @Get('pending')
  @UseGuards(AuthGuard)
  async listPendingForProfessional(@Session() session: UserSession) {
    return this.service.listPendingForProfessional(session.user.id);
  }

  @Get('by-token/:token')
  @AllowAnonymous()
  async getInvitationByToken(@Param('token') token: string) {
    return this.service.getInvitationByToken(token);
  }

  @Post(':id/accept-by-session')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async acceptInvitationBySession(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    return this.service.acceptInvitation(id, session.user.id);
  }

  @Post(':id/cancel')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async cancelInvitation(
    @Param('id') id: string,
    @TokenUserId() userId: string,
  ) {
    return this.service.cancelInvitation(id, userId);
  }

  @Post(':id/resend')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async resendInvitation(
    @Param('id') id: string,
    @TokenUserId() userId: string,
  ) {
    return this.service.resendInvitation(id, userId);
  }
}
