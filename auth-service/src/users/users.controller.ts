import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Logger,
  Patch,
  BadRequestException,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ClientId } from 'src/auth/guards/client-id.decorator';
import { ClientIdGuard } from 'src/auth/guards/client-id.guard';
import { TokenUserId } from 'src/auth/guards/token-user-id.decorator';
import type { User as UserType } from '../auth/schema';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@AllowAnonymous()
@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {
    console.log('=== USERS CONTROLLER INSTANTIATED ===');
  }

  @Get('test')
  testEndpoint() {
    console.log('=== TEST ENDPOINT HIT ===');
    return { status: 'ok', time: new Date().toISOString() };
  }

  @Get('test-client-guard')
  @UseGuards(ClientIdGuard)
  testClientIdEndpoint(@ClientId() clientId: string) {
    console.log('=== TEST CLIENT ID ENDPOINT HIT ===');
    console.log('clientId', clientId);
    console.log('=== TEST ENDPOINT HIT ===');
    return { status: 'ok', time: new Date().toISOString() };
  }

  @Get('me')
  @UseGuards(ClientIdGuard)
  async getUser(
    @TokenUserId() tokenUserId: string | undefined,
    @ClientId() clientId: string,
    @Session() session?: UserSession,
  ) {
    try {
      // Prefer token-based auth (works cross-domain for OIDC clients).
      // Fall back to session if available.
      let user: UserType | undefined;
      if (tokenUserId) {
        user = await this.usersService.getUser(tokenUserId);
      } else if (session?.user) {
        user = session.user as UserType;
      }

      if (!user) {
        throw new UnauthorizedException('Unauthorized');
      }
      const isOnboarded = await this.usersService.checkUserOnboarding(
        clientId,
        user,
      );
      console.log('isOnboarded', isOnboarded);
      if (!isOnboarded) {
        const result = await this.usersService.onboardUser(clientId, user);
        console.log('result', result);
        if (!result.success) {
          this.logger.warn(`Failed to onboard user: ${user.id}`);
        }
      }

      // Get auth provider info
      const authProvider = await this.usersService.getUserAuthProvider(user.id);

      return {
        ...user,
        authProvider,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error('Failed to get user' + error);
      throw new InternalServerErrorException('Failed to get user');
    }
  }

  @Patch('me/profile')
  async updateProfile(
    @Session() session: UserSession,
    @Body()
    body: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      country?: string;
      marriedStatus?: string;
      addressStreet?: string;
      addressCity?: string;
      addressState?: string;
      addressPostalCode?: string;
      clientType?: string;
      profilePromptDismissed?: boolean;
    },
  ) {
    try {
      if (!session || !session.user) {
        throw new UnauthorizedException('Unauthorized');
      }
      const user = session.user as UserType;
      await this.usersService.updateUserProfile(user.id, body);
      return { success: true };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error('Failed to update profile' + error);
      throw new InternalServerErrorException('Failed to update profile');
    }
  }

  @Delete('me')
  @UseGuards(ClientIdGuard)
  async deleteUser(
    @TokenUserId() tokenUserId: string | undefined,
    @ClientId() clientId: string,
  ) {
    try {
      if (!tokenUserId) {
        throw new UnauthorizedException('Unauthorized');
      }
      const user = await this.usersService.getUser(tokenUserId);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      this.logger.log(`Deleting user ${user.id} from app ${clientId}`);

      // 1. Delete from app's Supabase DB (cascades app-specific data)
      await this.usersService.deleteUserFromApp(clientId, user.id);

      // 2. Delete from auth server DB (cascades sessions, accounts, 2FA, OAuth)
      await this.usersService.deleteUser(user.id);

      this.logger.log(`Successfully deleted user ${user.id}`);
      return { success: true };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Failed to delete user: ${error}`);
      throw new InternalServerErrorException('Failed to delete account');
    }
  }
}
