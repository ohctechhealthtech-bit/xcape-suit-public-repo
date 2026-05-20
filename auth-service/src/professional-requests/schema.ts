import { pgTable, text, timestamp, integer, index } from 'drizzle-orm/pg-core';

export const professionalRequest = pgTable(
  'professional_request',
  {
    id: text('id').primaryKey(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text('email').notNull(),
    phoneNumber: text('phone_number').notNull(),
    country: text('country').notNull(),
    professionalType: text('professional_type', {
      enum: [
        'cpa',
        'international_tax_attorney',
        'cross_border_tax_specialist',
        'immigration_attorney',
        'estate_planner',
      ],
    }).notNull(),
    licenseNumber: text('license_number'),
    firmName: text('firm_name').notNull(),
    yearsOfExperience: integer('years_of_experience').notNull(),
    hashedPassword: text('hashed_password').notNull(),
    status: text('status', {
      enum: ['pending', 'approved', 'rejected'],
    })
      .default('pending')
      .notNull(),
    rejectionReason: text('rejection_reason'),
    reviewedAt: timestamp('reviewed_at'),
    reviewedBy: text('reviewed_by'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('professionalRequest_email_idx').on(table.email),
    index('professionalRequest_status_idx').on(table.status),
  ],
);

export type ProfessionalRequest = typeof professionalRequest.$inferSelect;
