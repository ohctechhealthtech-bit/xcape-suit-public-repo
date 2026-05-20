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
  Roles,
  Session,
} from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ProfessionalRequestsService } from './professional-requests.service';
import { CreateProfessionalRequestDto } from './dto/create-professional-request.dto';

@Controller('professional-requests')
export class ProfessionalRequestsController {
  private readonly logger = new Logger(ProfessionalRequestsController.name);

  constructor(private readonly service: ProfessionalRequestsService) {}

  @Post()
  @AllowAnonymous()
  @HttpCode(HttpStatus.CREATED)
  async createRequest(@Body() dto: CreateProfessionalRequestDto) {
    return this.service.createRequest(dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  @Roles(['admin'])
  async listRequests(@Query('status') status?: string) {
    return this.service.listRequests(status);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @Roles(['admin'])
  async getRequest(@Param('id') id: string) {
    return this.service.getRequest(id);
  }

  @Post(':id/approve')
  @UseGuards(AuthGuard)
  @Roles(['admin'])
  @HttpCode(HttpStatus.OK)
  async approveRequest(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    return this.service.approveRequest(id, session.user.id);
  }

  @Post(':id/reject')
  @UseGuards(AuthGuard)
  @Roles(['admin'])
  @HttpCode(HttpStatus.OK)
  async rejectRequest(
    @Param('id') id: string,
    @Body() body: { reason?: string },
    @Session() session: UserSession,
  ) {
    return this.service.rejectRequest(id, session.user.id, body?.reason);
  }
}
