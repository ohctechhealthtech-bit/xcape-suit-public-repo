import { Module } from '@nestjs/common';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  controllers: [ClientsController],
  providers: [ClientsService],
  imports: [DatabaseModule],
  exports: [ClientsService],
})
export class ClientsModule {}
