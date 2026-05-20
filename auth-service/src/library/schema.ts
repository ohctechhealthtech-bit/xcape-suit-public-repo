import {
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  boolean,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

export const libraryResource = pgTable(
  'library_resource',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    description: text('description'),
    type: text('type', {
      enum: ['document', 'video', 'link', 'guide', 'image'],
    })
      .default('document')
      .notNull(),
    tags: text('tags'),
    fileUrl: text('file_url'),
    externalUrl: text('external_url'),
    visibleToClients: boolean('visible_to_clients').default(true).notNull(),
    createdBy: text('created_by')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('libraryResource_createdBy_idx').on(table.createdBy),
    index('libraryResource_type_idx').on(table.type),
  ],
);

export type LibraryResource = typeof libraryResource.$inferSelect;
