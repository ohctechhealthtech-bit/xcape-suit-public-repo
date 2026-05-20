import { Controller, Get, Param } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { OptionalAuth } from '@thallesp/nestjs-better-auth';

@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @OptionalAuth()
  @Get()
  listAvailableApps() {
    return this.clientsService.listAvailableApps();
  }

  @OptionalAuth()
  @Get(':id')
  getClient(@Param('id') id: string) {
    return this.clientsService.getClient(id);
  }
}
