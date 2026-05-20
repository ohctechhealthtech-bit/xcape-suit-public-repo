import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { ClientIdGuard } from 'src/auth/guards/client-id.guard';
import { TokenUserId } from 'src/auth/guards/token-user-id.decorator';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { SubscriptionService } from './subscription.service';
import { UsersService } from 'src/users/users.service';

@AllowAnonymous()
@Controller('subscriptions')
export class SubscriptionController {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * Resolve the user ID from the OAuth access token (cross-domain) or
   * the Better Auth session cookie (same-domain / local dev).
   */
  private resolveUserId(
    tokenUserId: string | undefined,
    session: UserSession,
  ): string {
    const userId = tokenUserId ?? session?.user?.id;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized');
    }
    return userId;
  }

  @Get('plans')
  @UseGuards(ClientIdGuard)
  async listPlans() {
    return { plans: await this.subscriptionService.listPlans() };
  }

  @Get('bundles')
  @UseGuards(ClientIdGuard)
  async listBundles() {
    return { bundles: await this.subscriptionService.listBundles() };
  }

  @Get('me')
  @UseGuards(ClientIdGuard)
  async getUserSubscriptions(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    return {
      subscriptions:
        await this.subscriptionService.getUserSubscriptions(userId),
    };
  }

  @Post('subscribe')
  @UseGuards(ClientIdGuard)
  async subscribe(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
    @Body() body: { planId: string },
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    const email =
      session?.user?.email ?? (await this.usersService.getUser(userId)).email;
    return this.subscriptionService.subscribe(userId, email, body.planId);
  }

  @Post('subscribe-bundle')
  @UseGuards(ClientIdGuard)
  async subscribeBundle(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
    @Body() body: { bundleId: string },
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    const email =
      session?.user?.email ?? (await this.usersService.getUser(userId)).email;
    return this.subscriptionService.subscribeBundle(
      userId,
      email,
      body.bundleId,
    );
  }

  @Post('cancel')
  @UseGuards(ClientIdGuard)
  async cancelSubscription(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
    @Body() body: { subscriptionId: string },
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    return this.subscriptionService.cancelSubscription(
      userId,
      body.subscriptionId,
    );
  }

  @Post('cancel-bundle')
  @UseGuards(ClientIdGuard)
  async cancelBundle(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
    @Body() body: { bundleId: string },
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    return this.subscriptionService.cancelBundle(userId, body.bundleId);
  }

  @Get('access/:planSlug')
  @UseGuards(ClientIdGuard)
  async checkAccess(
    @TokenUserId() tokenUserId: string | undefined,
    @Session() session: UserSession,
    @Param('planSlug') planSlug: string,
  ) {
    const userId = this.resolveUserId(tokenUserId, session);
    const hasAccess = await this.subscriptionService.hasAccess(
      userId,
      planSlug,
    );
    return { hasAccess };
  }
}
