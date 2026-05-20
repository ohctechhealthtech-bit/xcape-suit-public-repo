import {
  Controller,
  Post,
  Get,
  Param,
  Query,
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
import { ClientInvitationsService } from './client-invitations.service';
import { CreateClientInvitationDto } from './dto/create-client-invitation.dto';
import { SendSubscriptionReminderDto } from './dto/send-subscription-reminder.dto';
import { IntroducePlatformDto } from './dto/introduce-platform.dto';

@AllowAnonymous()
@Controller('client-invitations')
export class ClientInvitationsController {
  private readonly logger = new Logger(ClientInvitationsController.name);

  constructor(private readonly service: ClientInvitationsService) {}

  @Get('clients/:clientId/platforms')
  @UseGuards(ClientIdGuard)
  async getClientPlatforms(
    @TokenUserId() userId: string,
    @Param('clientId') clientId: string,
  ) {
    return this.service.getClientPlatforms(userId, clientId);
  }

  @Get('clients/:clientId/platform-access/:platform')
  @UseGuards(ClientIdGuard)
  async checkClientPlatformAccess(
    @TokenUserId() userId: string,
    @Param('clientId') clientId: string,
    @Param('platform') platform: string,
  ) {
    return this.service.checkClientPlatformAccess(userId, clientId, platform);
  }

  @Post('clients/:clientId/introduce-platform')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async introducePlatform(
    @TokenUserId() userId: string,
    @Param('clientId') clientId: string,
    @Body() dto: IntroducePlatformDto,
  ) {
    return this.service.introducePlatform(
      userId,
      clientId,
      dto.platform,
      dto.message,
    );
  }

  @Post('clients/:clientId/send-subscription-reminder')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async sendSubscriptionReminder(
    @TokenUserId() userId: string,
    @Param('clientId') clientId: string,
    @Body() dto: SendSubscriptionReminderDto,
  ) {
    return this.service.sendSubscriptionReminder(
      userId,
      clientId,
      dto.platform,
    );
  }

  @Post()
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.CREATED)
  async createInvitation(
    @TokenUserId() userId: string,
    @Body() dto: CreateClientInvitationDto,
  ) {
    return this.service.createInvitation(userId, dto);
  }

  @Get()
  @UseGuards(ClientIdGuard)
  async listInvitations(@TokenUserId() userId: string) {
    return this.service.listInvitations(userId);
  }

  @Get('clients')
  @UseGuards(ClientIdGuard)
  async listClients(@TokenUserId() userId: string) {
    return this.service.listClients(userId);
  }

  @Get('professionals')
  @UseGuards(ClientIdGuard)
  async listProfessionals(
    @TokenUserId() userId: string,
    @Query('platform') platform?: string,
  ) {
    return this.service.listProfessionals(userId, platform);
  }

  @Post('request-platform-access')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async requestPlatformAccess(
    @TokenUserId() userId: string,
    @Body() body: { professionalId: string; platform: string },
  ) {
    return this.service.requestPlatformAccess(
      userId,
      body.professionalId,
      body.platform,
    );
  }

  @Get(':id')
  @UseGuards(ClientIdGuard)
  async getInvitation(@Param('id') id: string) {
    return this.service.getInvitation(id);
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

  @Get('by-token/:token')
  @AllowAnonymous()
  async getInvitationByToken(@Param('token') token: string) {
    return this.service.getInvitationByToken(token);
  }

  @Post(':id/accept')
  @UseGuards(ClientIdGuard)
  @HttpCode(HttpStatus.OK)
  async acceptInvitation(
    @Param('id') id: string,
    @TokenUserId() userId: string,
  ) {
    return this.service.acceptInvitation(id, userId);
  }
}
