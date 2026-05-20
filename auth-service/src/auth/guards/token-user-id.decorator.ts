/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  createParamDecorator,
  ExecutionContext,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';

const logger = new Logger('TokenUserIdDecorator');

/**
 * Parameter decorator to get the user ID resolved from the OAuth access token.
 * Must be used with ClientIdGuard which validates the token and attaches tokenUserId.
 *
 * @example
 * ```typescript
 * @UseGuards(ClientIdGuard)
 * @Get('resource')
 * getResource(@TokenUserId() userId: string) {
 *   // userId from the access token
 * }
 * ```
 */
export const TokenUserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest();
    const userId = request.tokenUserId as string | undefined;

    logger.log(`Extracting tokenUserId from request: ${userId ?? 'undefined'}`);

    return userId;
  },
);
