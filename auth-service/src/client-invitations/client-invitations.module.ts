import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { ClientInvitationsController } from './client-invitations.controller';
import { ClientInvitationsService } from './client-invitations.service';

@Module({
  imports: [DatabaseModule, SubscriptionModule],
  controllers: [ClientInvitationsController],
  providers: [ClientInvitationsService],
  exports: [ClientInvitationsService],
})
export class ClientInvitationsModule {}
