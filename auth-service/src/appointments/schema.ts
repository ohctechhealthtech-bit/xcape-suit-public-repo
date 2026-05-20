import {
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  integer,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

export const appointment = pgTable(
  'appointment',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    professionalId: text('professional_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    clientId: text('client_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    agenda: text('agenda'),
    notes: text('notes'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    durationMinutes: integer('duration_minutes').notNull().default(30),
    professionalTimezone: text('professional_timezone').notNull(),
    clientTimezone: text('client_timezone').notNull(),
    platform: text('platform', {
      enum: ['zoom', 'google_meet', 'microsoft_teams', 'other'],
    }).notNull(),
    meetingLink: text('meeting_link'),
    meetingId: text('meeting_id'),
    status: text('status', {
      enum: ['scheduled', 'cancelled', 'completed'],
    })
      .default('scheduled')
      .notNull(),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    cancellationReason: text('cancellation_reason'),
    remindersSent: text('reminders_sent').default('[]').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('appointment_clientId_idx').on(table.clientId),
    index('appointment_professionalId_idx').on(table.professionalId),
    index('appointment_status_idx').on(table.status),
    index('appointment_scheduledAt_idx').on(table.scheduledAt),
  ],
);

export type Appointment = typeof appointment.$inferSelect;
