import {
  pgTable,
  text,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

export const professionalInvitation = pgTable(
  'professional_invitation',
  {
    id: text('id').primaryKey(),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    professionalName: text('professional_name').notNull(),
    platform: text('platform').notNull(),
    status: text('status', {
      enum: ['pending', 'accepted', 'expired', 'cancelled'],
    })
      .default('pending')
      .notNull(),
    token: text('token').notNull().unique(),
    message: text('message'),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('professionalInvitation_email_idx').on(table.email),
    index('professionalInvitation_clientId_idx').on(table.clientId),
    index('professionalInvitation_token_idx').on(table.token),
    index('professionalInvitation_status_idx').on(table.status),
  ],
);

export type ProfessionalInvitation = typeof professionalInvitation.$inferSelect;
