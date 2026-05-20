import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, eq, or, gt } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { DATABASE_CONNECTION } from 'src/database/database-connection';
import * as authSchema from '../auth/schema';
import * as subSchema from './schema';
import {
  PAYMENT_PROVIDER,
  type PaymentProvider,
} from './payment-provider.interface';

type DbSchema = typeof authSchema & typeof subSchema;

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase<DbSchema>,
    @Inject(PAYMENT_PROVIDER)
    private readonly paymentProvider: PaymentProvider,
  ) {}

  // ── Catalog ──────────────────────────────────────────────────────────

  async listPlans() {
    return this.db
      .select()
      .from(subSchema.subscriptionPlan)
      .where(eq(subSchema.subscriptionPlan.isActive, true));
  }

  async listBundles() {
    const bundles = await this.db
      .select()
      .from(subSchema.subscriptionBundle)
      .where(eq(subSchema.subscriptionBundle.isActive, true));

    const bundlePlans = await this.db
      .select({
        bundleId: subSchema.bundlePlan.bundleId,
        planId: subSchema.bundlePlan.planId,
        planSlug: subSchema.subscriptionPlan.slug,
      })
      .from(subSchema.bundlePlan)
      .innerJoin(
        subSchema.subscriptionPlan,
        eq(subSchema.bundlePlan.planId, subSchema.subscriptionPlan.id),
      );

    return bundles.map((bundle) => {
      const plans = bundlePlans.filter((bp) => bp.bundleId === bundle.id);
      return {
        ...bundle,
        planIds: plans.map((p) => p.planId),
        planSlugs: plans.map((p) => p.planSlug),
      };
    });
  }

  // ── User subscriptions ───────────────────────────────────────────────

  async getUserSubscriptions(userId: string) {
    return this.db
      .select({
        id: subSchema.subscription.id,
        planId: subSchema.subscription.planId,
        planSlug: subSchema.subscriptionPlan.slug,
        planName: subSchema.subscriptionPlan.name,
        bundleId: subSchema.subscription.bundleId,
        status: subSchema.subscription.status,
        currentPeriodStart: subSchema.subscription.currentPeriodStart,
        currentPeriodEnd: subSchema.subscription.currentPeriodEnd,
        canceledAt: subSchema.subscription.canceledAt,
      })
      .from(subSchema.subscription)
      .innerJoin(
        subSchema.subscriptionPlan,
        eq(subSchema.subscription.planId, subSchema.subscriptionPlan.id),
      )
      .where(
        and(
          eq(subSchema.subscription.userId, userId),
          or(
            eq(subSchema.subscription.status, 'active'),
            and(
              eq(subSchema.subscription.status, 'canceled'),
              gt(subSchema.subscription.currentPeriodEnd, new Date()),
            ),
          ),
        ),
      );
  }

  // ── Subscribe to single plan ─────────────────────────────────────────

  async subscribe(userId: string, email: string, planId: string) {
    // Verify plan exists
    const [plan] = await this.db
      .select()
      .from(subSchema.subscriptionPlan)
      .where(
        and(
          eq(subSchema.subscriptionPlan.id, planId),
          eq(subSchema.subscriptionPlan.isActive, true),
        ),
      )
      .limit(1);

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    // Check for existing subscription (any status)
    const [existing] = await this.db
      .select()
      .from(subSchema.subscription)
      .where(
        and(
          eq(subSchema.subscription.userId, userId),
          eq(subSchema.subscription.planId, planId),
        ),
      )
      .limit(1);

    if (existing?.status === 'active') {
      throw new ConflictException('Already subscribed to this plan');
    }

    // Call payment provider
    const result = await this.paymentProvider.createSubscription({
      userId,
      email,
      planId,
      priceInCents: plan.priceInCents,
      interval: plan.interval,
      stripePriceId: plan.stripePriceId,
    });

    if (!result.success) {
      throw new Error('Payment provider failed to create subscription');
    }

    let subscriptionId: string;

    if (existing) {
      // Reactivate the existing canceled/expired row
      subscriptionId = existing.id;
      await this.db
        .update(subSchema.subscription)
        .set({
          status: 'active',
          bundleId: null,
          stripeSubscriptionId: result.externalSubscriptionId ?? null,
          stripeCustomerId: result.externalCustomerId ?? null,
          currentPeriodStart: result.currentPeriodStart,
          currentPeriodEnd: result.currentPeriodEnd,
          canceledAt: null,
        })
        .where(eq(subSchema.subscription.id, existing.id));
    } else {
      // Insert new subscription row
      subscriptionId = randomUUID();
      await this.db.insert(subSchema.subscription).values({
        id: subscriptionId,
        userId,
        planId,
        status: 'active',
        stripeSubscriptionId: result.externalSubscriptionId ?? null,
        stripeCustomerId: result.externalCustomerId ?? null,
        currentPeriodStart: result.currentPeriodStart,
        currentPeriodEnd: result.currentPeriodEnd,
      });
    }

    this.logger.log(
      `User ${userId} subscribed to plan ${plan.slug} (${this.paymentProvider.getProviderName()})`,
    );

    return { subscriptionId, planSlug: plan.slug };
  }

  // ── Subscribe to bundle ──────────────────────────────────────────────

  async subscribeBundle(userId: string, email: string, bundleId: string) {
    // Verify bundle exists
    const [bundle] = await this.db
      .select()
      .from(subSchema.subscriptionBundle)
      .where(
        and(
          eq(subSchema.subscriptionBundle.id, bundleId),
          eq(subSchema.subscriptionBundle.isActive, true),
        ),
      )
      .limit(1);

    if (!bundle) {
      throw new NotFoundException('Bundle not found');
    }

    // Get plans in this bundle
    const bundlePlans = await this.db
      .select({
        planId: subSchema.bundlePlan.planId,
        plan: subSchema.subscriptionPlan,
      })
      .from(subSchema.bundlePlan)
      .innerJoin(
        subSchema.subscriptionPlan,
        eq(subSchema.bundlePlan.planId, subSchema.subscriptionPlan.id),
      )
      .where(eq(subSchema.bundlePlan.bundleId, bundleId));

    if (!bundlePlans.length) {
      throw new NotFoundException('Bundle has no plans');
    }

    // Call payment provider once for the bundle
    const result = await this.paymentProvider.createSubscription({
      userId,
      email,
      planId: bundleId,
      priceInCents: bundle.priceInCents,
      interval: bundle.interval,
      stripePriceId: bundle.stripePriceId,
    });

    if (!result.success) {
      throw new Error('Payment provider failed to create subscription');
    }

    // Insert or reactivate one subscription row per plan in the bundle
    const subscriptionIds: string[] = [];
    for (const bp of bundlePlans) {
      const [existing] = await this.db
        .select()
        .from(subSchema.subscription)
        .where(
          and(
            eq(subSchema.subscription.userId, userId),
            eq(subSchema.subscription.planId, bp.planId),
          ),
        )
        .limit(1);

      if (existing?.status === 'active') {
        this.logger.log(
          `User ${userId} already subscribed to plan ${bp.plan.slug}, skipping`,
        );
        subscriptionIds.push(existing.id);
        continue;
      }

      if (existing) {
        // Reactivate canceled/expired row
        await this.db
          .update(subSchema.subscription)
          .set({
            status: 'active',
            bundleId,
            stripeSubscriptionId: result.externalSubscriptionId ?? null,
            stripeCustomerId: result.externalCustomerId ?? null,
            currentPeriodStart: result.currentPeriodStart,
            currentPeriodEnd: result.currentPeriodEnd,
            canceledAt: null,
          })
          .where(eq(subSchema.subscription.id, existing.id));
        subscriptionIds.push(existing.id);
      } else {
        const subId = randomUUID();
        await this.db.insert(subSchema.subscription).values({
          id: subId,
          userId,
          planId: bp.planId,
          bundleId,
          status: 'active',
          stripeSubscriptionId: result.externalSubscriptionId ?? null,
          stripeCustomerId: result.externalCustomerId ?? null,
          currentPeriodStart: result.currentPeriodStart,
          currentPeriodEnd: result.currentPeriodEnd,
        });
        subscriptionIds.push(subId);
      }
    }

    this.logger.log(
      `User ${userId} subscribed to bundle ${bundle.slug} (${subscriptionIds.length} plans)`,
    );

    return { bundleId, subscriptionIds, bundleSlug: bundle.slug };
  }

  // ── Cancel single subscription ───────────────────────────────────────

  async cancelSubscription(userId: string, subscriptionId: string) {
    const [sub] = await this.db
      .select()
      .from(subSchema.subscription)
      .where(
        and(
          eq(subSchema.subscription.id, subscriptionId),
          eq(subSchema.subscription.status, 'active'),
        ),
      )
      .limit(1);

    if (!sub) {
      throw new NotFoundException('Subscription not found');
    }

    if (sub.userId !== userId) {
      throw new ForbiddenException('Not your subscription');
    }

    const result = await this.paymentProvider.cancelSubscription({
      externalSubscriptionId: sub.stripeSubscriptionId,
      subscriptionId,
    });

    if (!result.success) {
      throw new Error('Payment provider failed to cancel subscription');
    }

    await this.db
      .update(subSchema.subscription)
      .set({ status: 'canceled', canceledAt: result.canceledAt })
      .where(eq(subSchema.subscription.id, subscriptionId));

    this.logger.log(`User ${userId} canceled subscription ${subscriptionId}`);
    return { success: true };
  }

  // ── Cancel bundle ────────────────────────────────────────────────────

  async cancelBundle(userId: string, bundleId: string) {
    const subs = await this.db
      .select()
      .from(subSchema.subscription)
      .where(
        and(
          eq(subSchema.subscription.userId, userId),
          eq(subSchema.subscription.bundleId, bundleId),
          eq(subSchema.subscription.status, 'active'),
        ),
      );

    if (!subs.length) {
      throw new NotFoundException('No active bundle subscriptions found');
    }

    const canceledAt = new Date();
    for (const sub of subs) {
      await this.paymentProvider.cancelSubscription({
        externalSubscriptionId: sub.stripeSubscriptionId,
        subscriptionId: sub.id,
      });

      await this.db
        .update(subSchema.subscription)
        .set({ status: 'canceled', canceledAt })
        .where(eq(subSchema.subscription.id, sub.id));
    }

    this.logger.log(
      `User ${userId} canceled bundle ${bundleId} (${subs.length} plans)`,
    );
    return { success: true, canceledCount: subs.length };
  }

  // ── Access check ─────────────────────────────────────────────────────

  async hasAccess(userId: string, planSlug: string): Promise<boolean> {
    const [result] = await this.db
      .select({ id: subSchema.subscription.id })
      .from(subSchema.subscription)
      .innerJoin(
        subSchema.subscriptionPlan,
        eq(subSchema.subscription.planId, subSchema.subscriptionPlan.id),
      )
      .where(
        and(
          eq(subSchema.subscription.userId, userId),
          eq(subSchema.subscriptionPlan.slug, planSlug),
          or(
            eq(subSchema.subscription.status, 'active'),
            and(
              eq(subSchema.subscription.status, 'canceled'),
              gt(subSchema.subscription.currentPeriodEnd, new Date()),
            ),
          ),
        ),
      )
      .limit(1);

    return !!result;
  }
}
