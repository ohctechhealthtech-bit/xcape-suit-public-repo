import { Module } from '@nestjs/common';
import { SupabaseController } from './supabase.controller';
import { SupabaseTokenService } from './supabase.service';

import { ClientsModule } from 'src/clients/clients.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  controllers: [SupabaseController],
  providers: [SupabaseTokenService],
  imports: [ClientsModule, UsersModule],
  exports: [SupabaseTokenService],
})
export class SupabaseModule {}
