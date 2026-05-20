import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DATABASE_CONNECTION } from './database-connection';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../auth/schema';
import * as subscriptionSchema from '../subscription/schema';
import * as professionalRequestSchema from '../professional-requests/schema';
import * as clientInvitationSchema from '../client-invitations/schema';
import * as ticketSchema from '../tickets/schema';
import * as appointmentSchema from '../appointments/schema';

@Module({
  imports: [ConfigModule],
  controllers: [],
  providers: [
    {
      provide: DATABASE_CONNECTION,
      useFactory: (configService: ConfigService) => {
        const connectionPool = new Pool({
          connectionString: configService.getOrThrow('DATABASE_URL'),
        });
        return drizzle(connectionPool, {
          schema: {
            ...schema,
            ...subscriptionSchema,
            ...professionalRequestSchema,
            ...clientInvitationSchema,
            ...ticketSchema,
            ...appointmentSchema,
          },
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [DATABASE_CONNECTION],
})
export class DatabaseModule {}
