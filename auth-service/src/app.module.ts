import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { DATABASE_CONNECTION } from './database/database-connection';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import getAuthInstance from './auth/instance';
import { UsersModule } from './users/users.module';
import { SupabaseModule } from './supabase/supabase.module';
import { CronModule } from './cron/cron.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { ProfessionalRequestsModule } from './professional-requests/professional-requests.module';
import { ClientInvitationsModule } from './client-invitations/client-invitations.module';
import { ProfessionalInvitationsModule } from './professional-invitations/professional-invitations.module';
import { TicketsModule } from './tickets/tickets.module';
import { AppointmentsModule } from './appointments/appointments.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule.forRootAsync({
      imports: [DatabaseModule, ConfigModule],
      useFactory: (
        databaseConnection: NodePgDatabase,
        configService: ConfigService,
      ) => {
        const authInstance = getAuthInstance(configService, databaseConnection);
        return {
          auth: authInstance,
          disableGlobalAuthGuard: true,
        };
      },
      inject: [DATABASE_CONNECTION, ConfigService],
    }),
    UsersModule,
    SupabaseModule,
    CronModule,
    SubscriptionModule,
    ProfessionalRequestsModule,
    ClientInvitationsModule,
    ProfessionalInvitationsModule,
    TicketsModule,
    AppointmentsModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
