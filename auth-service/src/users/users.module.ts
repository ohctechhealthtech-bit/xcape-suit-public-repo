import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { DatabaseModule } from 'src/database/database.module';
import { SupabaseTokenService } from 'src/supabase/supabase.service';
import { ClientsModule } from 'src/clients/clients.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService, SupabaseTokenService],
  imports: [DatabaseModule, ClientsModule],
  exports: [UsersService],
})
export class UsersModule {}
