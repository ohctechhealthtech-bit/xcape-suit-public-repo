import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProfessionalInvitationsController } from './professional-invitations.controller';
import { ProfessionalInvitationsService } from './professional-invitations.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ProfessionalInvitationsController],
  providers: [ProfessionalInvitationsService],
  exports: [ProfessionalInvitationsService],
})
export class ProfessionalInvitationsModule {}
