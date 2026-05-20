import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProfessionalRequestsController } from './professional-requests.controller';
import { ProfessionalRequestsService } from './professional-requests.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ProfessionalRequestsController],
  providers: [ProfessionalRequestsService],
  exports: [ProfessionalRequestsService],
})
export class ProfessionalRequestsModule {}
