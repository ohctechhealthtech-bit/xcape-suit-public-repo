import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { UsersModule } from 'src/users/users.module';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { PAYMENT_PROVIDER } from './payment-provider.interface';
import { DummyPaymentProvider } from './providers/dummy-payment.provider';

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [SubscriptionController],
  providers: [
    SubscriptionService,
    { provide: PAYMENT_PROVIDER, useClass: DummyPaymentProvider },
  ],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
