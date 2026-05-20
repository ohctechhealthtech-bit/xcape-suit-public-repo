export interface CreateSubscriptionParams {
  userId: string;
  email: string;
  planId: string;
  priceInCents: number;
  interval: string;
  stripePriceId?: string | null;
}

export interface CreateSubscriptionResult {
  success: boolean;
  externalSubscriptionId?: string;
  externalCustomerId?: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
}

export interface CancelSubscriptionParams {
  externalSubscriptionId?: string | null;
  subscriptionId: string;
}

export interface CancelSubscriptionResult {
  success: boolean;
  canceledAt: Date;
}

export interface PaymentProvider {
  createSubscription(
    params: CreateSubscriptionParams,
  ): Promise<CreateSubscriptionResult>;

  cancelSubscription(
    params: CancelSubscriptionParams,
  ): Promise<CancelSubscriptionResult>;

  getProviderName(): string;
}

export const PAYMENT_PROVIDER = 'PAYMENT_PROVIDER';
