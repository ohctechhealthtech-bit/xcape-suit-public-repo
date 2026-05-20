import { relations } from 'drizzle-orm';
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from '../auth/schema';

// ── Subscription Plan (product catalog) ──────────────────────────────
export const subscriptionPlan = pgTable('subscription_plan', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  priceInCents: integer('price_in_cents').notNull(),
  currency: text('currency').notNull().default('usd'),
  interval: text('interval').notNull().default('month'),
  stripePriceId: text('stripe_price_id'),
  stripeProductId: text('stripe_product_id'),
  isActive: boolean('is_active').notNull().default(true),
  metadata: text('metadata'), // JSON text
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ── Subscription Bundle ──────────────────────────────────────────────
export const subscriptionBundle = pgTable('subscription_bundle', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  priceInCents: integer('price_in_cents').notNull(),
  currency: text('currency').notNull().default('usd'),
  interval: text('interval').notNull().default('month'),
  stripePriceId: text('stripe_price_id'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ── Bundle ↔ Plan junction ───────────────────────────────────────────
export const bundlePlan = pgTable(
  'bundle_plan',
  {
    id: text('id').primaryKey(),
    bundleId: text('bundle_id')
      .notNull()
      .references(() => subscriptionBundle.id, { onDelete: 'cascade' }),
    planId: text('plan_id')
      .notNull()
      .references(() => subscriptionPlan.id, { onDelete: 'cascade' }),
  },
  (table) => [
    uniqueIndex('bundle_plan_bundle_plan_idx').on(table.bundleId, table.planId),
  ],
);

// ── Subscription (user subscriptions — multiple per user) ────────────
export const subscription = pgTable(
  'subscription',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    planId: text('plan_id')
      .notNull()
      .references(() => subscriptionPlan.id),
    bundleId: text('bundle_id').references(() => subscriptionBundle.id),
    status: text('status').notNull().default('active'), // active | canceled | past_due | expired
    stripeSubscriptionId: text('stripe_subscription_id'),
    stripeCustomerId: text('stripe_customer_id'),
    currentPeriodStart: timestamp('current_period_start').notNull(),
    currentPeriodEnd: timestamp('current_period_end').notNull(),
    canceledAt: timestamp('canceled_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('subscription_userId_idx').on(table.userId),
    index('subscription_planId_idx').on(table.planId),
    index('subscription_bundleId_idx').on(table.bundleId),
    uniqueIndex('subscription_user_plan_idx').on(table.userId, table.planId),
  ],
);

// ── Relations ────────────────────────────────────────────────────────

export const subscriptionPlanRelations = relations(
  subscriptionPlan,
  ({ many }) => ({
    bundlePlans: many(bundlePlan),
    subscriptions: many(subscription),
  }),
);

export const subscriptionBundleRelations = relations(
  subscriptionBundle,
  ({ many }) => ({
    bundlePlans: many(bundlePlan),
    subscriptions: many(subscription),
  }),
);

export const bundlePlanRelations = relations(bundlePlan, ({ one }) => ({
  bundle: one(subscriptionBundle, {
    fields: [bundlePlan.bundleId],
    references: [subscriptionBundle.id],
  }),
  plan: one(subscriptionPlan, {
    fields: [bundlePlan.planId],
    references: [subscriptionPlan.id],
  }),
}));

export const subscriptionRelations = relations(subscription, ({ one }) => ({
  user: one(user, {
    fields: [subscription.userId],
    references: [user.id],
  }),
  plan: one(subscriptionPlan, {
    fields: [subscription.planId],
    references: [subscriptionPlan.id],
  }),
  bundle: one(subscriptionBundle, {
    fields: [subscription.bundleId],
    references: [subscriptionBundle.id],
  }),
}));

// ── Type exports ─────────────────────────────────────────────────────
export type SubscriptionPlan = typeof subscriptionPlan.$inferSelect;
export type SubscriptionBundle = typeof subscriptionBundle.$inferSelect;
export type BundlePlan = typeof bundlePlan.$inferSelect;
export type Subscription = typeof subscription.$inferSelect;
