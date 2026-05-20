/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Inject,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and, gt } from 'drizzle-orm';
import { DATABASE_CONNECTION } from 'src/database/database-connection';
import * as schema from '../../auth/schema';

// Metadata keys used by @thallesp/nestjs-better-auth
const PUBLIC_KEY = 'PUBLIC';
const OPTIONAL_KEY = 'OPTIONAL';

/**
 * Guard that extracts and validates the client ID from the Bearer token.
 * Attaches the clientId to the request object for use by the @ClientId() decorator.
 */
@Injectable()
export class ClientIdGuard implements CanActivate {
  private readonly logger = new Logger(ClientIdGuard.name);
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase<typeof schema>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const routePath = `${request.method} ${request.url}`;
    this.logger.log(`Route path: ${routePath}`);
    try {
      console.log('=== AUTH GUARD DEBUG ===');
      console.log('Authorization header:', request.headers.authorization);
      console.log('Cookies:', request.headers.cookie);

      // Check if route is public or optional auth (using @thallesp/nestjs-better-auth metadata keys)
      const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);
      const isOptionalAuth = this.reflector.getAllAndOverride<boolean>(
        OPTIONAL_KEY,
        [context.getHandler(), context.getClass()],
      );

      this.logger.log(
        `Route flags - isPublic: ${isPublic}, isOptionalAuth: ${isOptionalAuth}`,
      );

      const authHeader = request.headers['authorization'] as string | undefined;
      this.logger.log(
        `Authorization header present: ${!!authHeader}, starts with Bearer: ${authHeader?.startsWith('Bearer ')}`,
      );

      // If no auth header and route is public/optional, allow without clientId
      if (!authHeader?.startsWith('Bearer ')) {
        if (isPublic || isOptionalAuth) {
          this.logger.log(
            `No Bearer token but route is public/optional, allowing without clientId`,
          );
          request.clientId = undefined;
          return true;
        }
        this.logger.warn(`UNAUTHORIZED: Missing Bearer token for ${routePath}`);
        throw new UnauthorizedException('Missing Bearer token');
      }

      const accessToken = authHeader.slice(7);
      this.logger.log(
        `Extracted access token: ${accessToken.substring(0, 20)}...`,
      );

      const tokenRecord = await this.db
        .select({
          clientId: schema.oauthAccessToken.clientId,
          userId: schema.oauthAccessToken.userId,
        })
        .from(schema.oauthAccessToken)
        .where(
          and(
            eq(schema.oauthAccessToken.accessToken, accessToken),
            gt(schema.oauthAccessToken.accessTokenExpiresAt, new Date()),
          ),
        )
        .limit(1);

      this.logger.log(`Token lookup result: ${JSON.stringify(tokenRecord)}`);

      if (!tokenRecord.length || !tokenRecord[0].clientId) {
        if (isPublic || isOptionalAuth) {
          this.logger.log(
            `Token not found but route is public/optional, allowing without clientId`,
          );
          request.clientId = undefined;
          request.tokenUserId = undefined;
          return true;
        }
        this.logger.warn(
          `UNAUTHORIZED: Invalid or expired access token for ${routePath}`,
        );
        throw new UnauthorizedException('Invalid or expired access token');
      }

      this.logger.log(
        `Successfully validated token, clientId: ${tokenRecord[0].clientId}`,
      );
      request.clientId = tokenRecord[0].clientId;
      request.tokenUserId = tokenRecord[0].userId;
      return true;
    } catch (error) {
      this.logger.error(`Database error during token lookup: ${error}`);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.warn(`UNAUTHORIZED: Error validating token for ${routePath}`);
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
