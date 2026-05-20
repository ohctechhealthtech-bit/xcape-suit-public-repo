import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DATABASE_CONNECTION } from '../database/database-connection';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { session, oauthAccessToken, verification } from '../auth/schema';
import { and, lt, isNotNull } from 'drizzle-orm';

@Injectable()
export class SessionCleanupService {
  private readonly logger = new Logger(SessionCleanupService.name);

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: NodePgDatabase,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredRecordsCleanup() {
    const now = new Date();

    await Promise.allSettled([
      this.cleanupExpiredSessions(now),
      this.cleanupExpiredOauthTokens(now),
      this.cleanupExpiredVerifications(now),
    ]);
  }

  private async cleanupExpiredSessions(now: Date) {
    try {
      const result = await this.db
        .delete(session)
        .where(lt(session.expiresAt, now))
        .returning({ id: session.id });

      if (result.length > 0) {
        this.logger.log(`Cleaned up ${result.length} expired sessions`);
      }
    } catch (error) {
      this.logger.error('Failed to clean up expired sessions', error);
    }
  }

  private async cleanupExpiredOauthTokens(now: Date) {
    try {
      const result = await this.db
        .delete(oauthAccessToken)
        .where(
          and(
            isNotNull(oauthAccessToken.accessTokenExpiresAt),
            lt(oauthAccessToken.accessTokenExpiresAt, now),
          ),
        )
        .returning({ id: oauthAccessToken.id });

      if (result.length > 0) {
        this.logger.log(
          `Cleaned up ${result.length} expired OAuth access tokens`,
        );
      }
    } catch (error) {
      this.logger.error('Failed to clean up expired OAuth tokens', error);
    }
  }

  private async cleanupExpiredVerifications(now: Date) {
    try {
      const result = await this.db
        .delete(verification)
        .where(lt(verification.expiresAt, now))
        .returning({ id: verification.id });

      if (result.length > 0) {
        this.logger.log(
          `Cleaned up ${result.length} expired verification records`,
        );
      }
    } catch (error) {
      this.logger.error('Failed to clean up expired verifications', error);
    }
  }
}
