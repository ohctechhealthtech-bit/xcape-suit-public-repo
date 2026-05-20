/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  createParamDecorator,
  ExecutionContext,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';

const logger = new Logger('ClientIdDecorator');

/**
 * Parameter decorator to get the client ID from the request.
 * Must be used with ClientIdGuard which validates and attaches the clientId.
 *
 * @example
 * ```typescript
 * @UseGuards(ClientIdGuard)
 * @Get('resource')
 * getResource(@ClientId() clientId: string) {
 *   // clientId is validated and available
 * }
 * ```
 */
export const ClientId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const clientId = request.clientId as string | undefined;

    logger.log(`Extracting clientId from request: ${clientId ?? 'undefined'}`);

    if (!clientId) {
      logger.warn(
        `UNAUTHORIZED: Client ID not found on request. ` +
          `Authorization header present: ${!!request.headers['authorization']}`,
      );
      throw new UnauthorizedException('Unauthorized');
    }

    return clientId;
  },
);
