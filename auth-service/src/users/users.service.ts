/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../auth/schema';
import { DATABASE_CONNECTION } from 'src/database/database-connection';
import { eq } from 'drizzle-orm';
import { SupabaseTokenService } from 'src/supabase/supabase.service';
import type { User as UserType } from '../auth/schema';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase<typeof schema>,
    private readonly supabaseTokenService: SupabaseTokenService,
    private readonly configService: ConfigService,
  ) {}

  async getUser(userId: string) {
    const user = await this.db
      .select()
      .from(schema.user)
      .where(eq(schema.user.id, userId))
      .limit(1);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user[0];
  }

  async checkUserOnboarding(
    clientId: string,
    user: UserType,
  ): Promise<boolean> {
    const supabase = this.supabaseTokenService.getAppDBClient(clientId);
    if (!supabase) {
      throw new NotFoundException('Client not found');
    }
    const result = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (result.error) {
      console.log('result.error', result.error);
      throw new NotFoundException('Failed to check user onboarding');
    }
    return result?.count ? result.count > 0 : false;
  }

  async onboardUser(clientId: string, user: UserType) {
    const supabase = this.supabaseTokenService.getAppDBClient(clientId);
    if (!supabase) {
      throw new NotFoundException('Client not found');
    }
    const dashboardUrl = this.configService.getOrThrow(`DASHBOARD_${clientId}`);
    const result = await supabase.functions.invoke('onboard-user', {
      body: {
        userId: user.id,
        email: user.email,
        username: user.name,
        dashboardUrl,
      },
    });
    if (result.error) {
      this.logger.error(`Failed to onboard user: ${user.id}`);
      return { success: false };
    }
    return { success: true };
  }

  private static readonly VALID_MARRIED_STATUSES = [
    'single',
    'married',
    'divorced',
    'widowed',
    'prefer_not_to_say',
  ];

  private static readonly VALID_CLIENT_TYPES = [
    'individual',
    'business',
    'trust',
    'estate',
  ];

  async updateUserProfile(
    userId: string,
    data: {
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
    if (
      data.marriedStatus !== undefined &&
      !UsersService.VALID_MARRIED_STATUSES.includes(data.marriedStatus)
    ) {
      throw new BadRequestException(
        `Invalid marriedStatus. Must be one of: ${UsersService.VALID_MARRIED_STATUSES.join(', ')}`,
      );
    }

    if (
      data.clientType !== undefined &&
      !UsersService.VALID_CLIENT_TYPES.includes(data.clientType)
    ) {
      throw new BadRequestException(
        `Invalid clientType. Must be one of: ${UsersService.VALID_CLIENT_TYPES.join(', ')}`,
      );
    }

    const updates: Record<string, any> = {};
    if (data.firstName !== undefined) updates.firstName = data.firstName;
    if (data.lastName !== undefined) updates.lastName = data.lastName;
    if (data.phoneNumber !== undefined) updates.phoneNumber = data.phoneNumber;
    if (data.country !== undefined) updates.country = data.country;
    if (data.marriedStatus !== undefined)
      updates.marriedStatus = data.marriedStatus;
    if (data.addressStreet !== undefined)
      updates.addressStreet = data.addressStreet;
    if (data.addressCity !== undefined) updates.addressCity = data.addressCity;
    if (data.addressState !== undefined)
      updates.addressState = data.addressState;
    if (data.addressPostalCode !== undefined)
      updates.addressPostalCode = data.addressPostalCode;
    if (data.clientType !== undefined) updates.clientType = data.clientType;
    if (data.profilePromptDismissed !== undefined)
      updates.profilePromptDismissed = data.profilePromptDismissed;

    if (Object.keys(updates).length === 0) return;

    // Also update name if first/last name changed
    if (data.firstName || data.lastName) {
      const currentUser = await this.getUser(userId);
      const firstName = data.firstName || currentUser.firstName || '';
      const lastName = data.lastName || currentUser.lastName || '';
      updates.name = `${firstName} ${lastName}`.trim();
    }

    await this.db
      .update(schema.user)
      .set(updates)
      .where(eq(schema.user.id, userId));
  }

  async getUserAuthProvider(userId: string): Promise<string> {
    const accounts = await this.db
      .select({ providerId: schema.account.providerId })
      .from(schema.account)
      .where(eq(schema.account.userId, userId))
      .limit(1);
    return accounts[0]?.providerId ?? 'credential';
  }

  async deleteUserFromApp(clientId: string, userId: string): Promise<void> {
    const supabase = this.supabaseTokenService.getAppDBClient(clientId);
    if (!supabase) {
      throw new NotFoundException('Client not found');
    }
    // Delete from app's users table — FK cascades handle child tables,
    // SET NULL FKs (client_invitations.client_id, professional_invitations.professional_id)
    // are handled automatically by the DB constraints
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('user_id', userId);
    if (error) {
      this.logger.error(
        `Failed to delete user ${userId} from app DB: ${error.message}`,
      );
      throw new InternalServerErrorException(
        'Failed to delete user from application',
      );
    }
  }

  async deleteUser(userId: string): Promise<void> {
    // Delete from auth server's user table — cascades sessions, accounts, two_factor, oauth_* tables
    await this.db.delete(schema.user).where(eq(schema.user.id, userId));
  }
}
