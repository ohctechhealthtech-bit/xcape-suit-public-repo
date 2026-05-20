import {
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

export const ticket = pgTable(
  'ticket',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ticketNumber: text('ticket_number').notNull().unique(),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    subject: text('subject').notNull(),
    description: text('description').notNull(),
    severity: text('severity', {
      enum: ['low', 'medium', 'high', 'urgent'],
    })
      .default('medium')
      .notNull(),
    category: text('category', {
      enum: [
        'document_request',
        'change_request',
        'information_needed',
        'action_required',
        'other',
      ],
    })
      .default('other')
      .notNull(),
    status: text('status', {
      enum: ['open', 'in_progress', 'resolved', 'closed'],
    })
      .default('open')
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('ticket_clientId_idx').on(table.clientId),
    index('ticket_professionalId_idx').on(table.professionalId),
    index('ticket_status_idx').on(table.status),
    uniqueIndex('ticket_ticketNumber_idx').on(table.ticketNumber),
  ],
);

export const ticketComment = pgTable(
  'ticket_comment',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ticketId: uuid('ticket_id')
      .notNull()
      .references(() => ticket.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    authorRole: text('author_role', {
      enum: ['professional', 'client'],
    }).notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('ticketComment_ticketId_idx').on(table.ticketId)],
);

export type Ticket = typeof ticket.$inferSelect;
export type TicketComment = typeof ticketComment.$inferSelect;
