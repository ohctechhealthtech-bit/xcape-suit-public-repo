import { config } from 'dotenv';
import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../auth/schema';
import * as subscriptionSchema from './schema';

config({ path: '.env' });

const { subscriptionPlan, subscriptionBundle, bundlePlan } = subscriptionSchema;

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const pool = new Pool({ connectionString });
  const db = drizzle({
    client: pool,
    schema: { ...schema, ...subscriptionSchema },
  });

  console.log('Seeding subscription plans...\n');

  // ── Plans ────────────────────────────────────────────────────────────
  const plans = [
    {
      id: randomUUID(),
      slug: 'renounce-right-tracker',
      name: 'Renounce Right Tracker',
      description: 'Essential companion for the entire renunciation process',
      priceInCents: 19900,
    },
    {
      id: randomUUID(),
      slug: 'xcape-networth',
      name: 'Xcape NetWorth',
      description: 'Advanced exit tax modeling and asset tracking',
      priceInCents: 22900,
    },
    {
      id: randomUUID(),
      slug: 'xcape-evaluate',
      name: 'Xcape Evaluate',
      description: 'Comprehensive evaluation and readiness assessment tools',
      priceInCents: 19900,
    },
    {
      id: randomUUID(),
      slug: 'xcape-compliance-test',
      name: 'Xcape Compliance Test Tool',
      description:
        '5-year tax compliance questionnaire and covered expatriate status test',
      priceInCents: 29900,
    },
  ];

  for (const plan of plans) {
    await db
      .insert(subscriptionPlan)
      .values(plan)
      .onConflictDoUpdate({
        target: subscriptionPlan.slug,
        set: {
          name: plan.name,
          description: plan.description,
          priceInCents: plan.priceInCents,
          updatedAt: new Date(),
        },
      });
    console.log(
      `  Plan: ${plan.name} ($${(plan.priceInCents / 100).toFixed(2)})`,
    );
  }

  // Re-fetch plan rows to get stable IDs (in case of upsert)
  const allPlans = await db.select().from(subscriptionPlan);
  const planBySlug = Object.fromEntries(allPlans.map((p) => [p.slug, p]));

  // ── Bundles ──────────────────────────────────────────────────────────
  const bundles = [
    {
      id: randomUUID(),
      slug: 'essentials',
      name: 'Essentials Bundle',
      description: 'Renounce Right Tracker + Xcape Evaluate',
      priceInCents: 38900,
      planSlugs: ['renounce-right-tracker', 'xcape-evaluate'],
    },
    {
      id: randomUUID(),
      slug: 'professional',
      name: 'Professional Bundle',
      description: 'All 4 tools at a discounted price',
      priceInCents: 59900,
      planSlugs: [
        'renounce-right-tracker',
        'xcape-networth',
        'xcape-evaluate',
        'xcape-compliance-test',
      ],
    },
  ];

  for (const bundle of bundles) {
    const { planSlugs, ...bundleValues } = bundle;

    await db
      .insert(subscriptionBundle)
      .values(bundleValues)
      .onConflictDoUpdate({
        target: subscriptionBundle.slug,
        set: {
          name: bundleValues.name,
          description: bundleValues.description,
          priceInCents: bundleValues.priceInCents,
          updatedAt: new Date(),
        },
      });

    // Re-fetch to get stable ID
    const [bundleRow] = await db
      .select()
      .from(subscriptionBundle)
      .where(eq(subscriptionBundle.slug, bundleValues.slug));

    for (const planSlug of planSlugs) {
      const plan = planBySlug[planSlug];
      if (!plan) {
        console.warn(`  Warning: plan "${planSlug}" not found, skipping`);
        continue;
      }
      await db
        .insert(bundlePlan)
        .values({ id: randomUUID(), bundleId: bundleRow.id, planId: plan.id })
        .onConflictDoNothing();
    }

    console.log(
      `  Bundle: ${bundleValues.name} ($${(bundleValues.priceInCents / 100).toFixed(2)}) — ${planSlugs.join(', ')}`,
    );
  }

  console.log('\nSeeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
