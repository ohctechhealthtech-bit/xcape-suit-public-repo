import {
  pgTable,
  text,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

export const clientInvitation = pgTable(
  'client_invitation',
  {
    id: text('id').primaryKey(),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    phoneNumber: text('phone_number'),
    country: text('country'),
    addressStreet: text('address_street'),
    addressCity: text('address_city'),
    addressState: text('address_state'),
    addressPostalCode: text('address_postal_code'),
    marriedStatus: text('married_status'),
    clientType: text('client_type'),
    platforms: text('platforms').notNull(), // JSON array string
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
    index('clientInvitation_email_idx').on(table.email),
    index('clientInvitation_professionalId_idx').on(table.professionalId),
    index('clientInvitation_token_idx').on(table.token),
    index('clientInvitation_status_idx').on(table.status),
  ],
);

export const clientProfessional = pgTable(
  'client_professional',
  {
    id: text('id').primaryKey(),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    platforms: text('platforms').notNull(), // JSON array string
    status: text('status', {
      enum: ['active', 'inactive'],
    })
      .default('active')
      .notNull(),
    invitationId: text('invitation_id').references(() => clientInvitation.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('clientProfessional_clientId_idx').on(table.clientId),
    index('clientProfessional_professionalId_idx').on(table.professionalId),
    uniqueIndex('clientProfessional_client_professional_unique').on(
      table.clientId,
      table.professionalId,
    ),
  ],
);

export const subscriptionReminder = pgTable(
  'subscription_reminder',
  {
    id: text('id').primaryKey(),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    platform: text('platform').notNull(),
    sentAt: timestamp('sent_at').defaultNow().notNull(),
  },
  (table) => [
    index('subscriptionReminder_lookup_idx').on(
      table.professionalId,
      table.clientId,
      table.platform,
    ),
  ],
);

export const platformIntroduction = pgTable(
  'platform_introduction',
  {
    id: text('id').primaryKey(),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    platform: text('platform').notNull(),
    sentAt: timestamp('sent_at').defaultNow().notNull(),
  },
  (table) => [
    index('platformIntroduction_lookup_idx').on(
      table.professionalId,
      table.clientId,
      table.platform,
    ),
  ],
);

export type ClientInvitation = typeof clientInvitation.$inferSelect;
export type ClientProfessional = typeof clientProfessional.$inferSelect;
export type SubscriptionReminder = typeof subscriptionReminder.$inferSelect;
export type PlatformIntroduction = typeof platformIntroduction.$inferSelect;
