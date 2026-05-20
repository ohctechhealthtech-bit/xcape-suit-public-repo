import { Injectable, Logger } from '@nestjs/common';
import type {
  PaymentProvider,
  CreateSubscriptionParams,
  CreateSubscriptionResult,
  CancelSubscriptionParams,
  CancelSubscriptionResult,
} from '../payment-provider.interface';

@Injectable()
export class DummyPaymentProvider implements PaymentProvider {
  private readonly logger = new Logger(DummyPaymentProvider.name);

  async createSubscription(
    params: CreateSubscriptionParams,
  ): Promise<CreateSubscriptionResult> {
    this.logger.log(
      `[dummy] Creating subscription for user=${params.userId}, plan=${params.planId}`,
    );

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    return await Promise.resolve({
      success: true,
      externalSubscriptionId: `dummy_sub_${Date.now()}`,
      externalCustomerId: `dummy_cus_${params.userId}`,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
    });
  }

  async cancelSubscription(
    params: CancelSubscriptionParams,
  ): Promise<CancelSubscriptionResult> {
    this.logger.log(`[dummy] Canceling subscription=${params.subscriptionId}`);

    return await Promise.resolve({
      success: true,
      canceledAt: new Date(),
    });
  }

  getProviderName(): string {
    return 'dummy';
  }
}
