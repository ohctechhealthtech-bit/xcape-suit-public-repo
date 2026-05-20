import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and, desc, inArray } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { randomBytes } from 'crypto';
import { DATABASE_CONNECTION } from '../database/database-connection';
import {
  clientInvitation,
  clientProfessional,
  subscriptionReminder,
  platformIntroduction,
} from './schema';
import { CreateClientInvitationDto } from './dto/create-client-invitation.dto';
import { user, oauthAccessToken } from '../auth/schema';
import { createEmailSender, type EmailSender } from '../email';
import {
  clientInvitationHtml,
  clientInvitationText,
} from '../email/templates/client-invitation';
import {
  subscriptionReminderHtml,
  subscriptionReminderText,
} from '../email/templates/subscription-reminder';
import {
  platformIntroductionHtml,
  platformIntroductionText,
} from '../email/templates/platform-introduction';
import {
  platformAccessRequestHtml,
  platformAccessRequestText,
} from '../email/templates/platform-access-request';
import { SubscriptionService } from '../subscription/subscription.service';

const PLATFORM_TO_PLAN_SLUG: Record<string, string> = {
  renounce_right: 'renounce-right-tracker',
  xcape_networth: 'xcape-networth',
  xcape_valuate: 'xcape-evaluate',
};

const PLATFORM_DISPLAY_NAMES: Record<string, string> = {
  renounce_right: 'Renounce Right',
  xcape_networth: 'Xcape Networth',
  xcape_valuate: 'Xcape Valuate',
};

/** Maps OAuth client IDs to platform names */
const OAUTH_CLIENT_TO_PLATFORM: Record<string, string> = {
  client_5ff25c4506b61fd7fdd0bededaeeaaba: 'renounce_right',
  client_rZeApXfaTDUgjOtEEQeSbFlKWfCmXpvl: 'xcape_networth',
  client_LLRWODBMIGbvVQMWtcuIFNjoWZmjbXwJ: 'xcape_valuate',
};

const ALL_OAUTH_CLIENT_IDS = Object.keys(OAUTH_CLIENT_TO_PLATFORM);

/** Minimum hours between reminders for the same (professional, client, platform) */
const REMINDER_COOLDOWN_HOURS = 72;

const PLATFORM_BILLING_CONFIG: Record<string, { urlKey: string; defaultUrl: string; path: string }> = {
  renounce_right: {
    urlKey: 'RENOUNCE_RIGHT_APP_URL',
    defaultUrl: 'https://renounceright.com',
    path: '/dashboard/settings',
  },
  xcape_networth: {
    urlKey: 'XCAPE_NETWORTH_APP_REDIRECT_URL',
    defaultUrl: 'http://localhost:3002',
    path: '/dashboard/settings',
  },
  xcape_valuate: {
    urlKey: 'XCAPE_VALUATE_APP_REDIRECT_URL',
    defaultUrl: 'http://localhost:3003',
    path: '/dashboard/settings',
  },
};

@Injectable()
export class ClientInvitationsService {
  private readonly logger = new Logger(ClientInvitationsService.name);
  private readonly emailSender: EmailSender;

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
    private readonly configService: ConfigService,
    private readonly subscriptionService: SubscriptionService,
  ) {
    this.emailSender = createEmailSender(configService);
  }

  private buildAcceptUrl(token: string): string {
    const baseUrl =
      this.configService.get<string>('AUTH_LOGIN_PAGE_URL') ||
      'http://localhost:3001/login';
    // Strip /login to get the auth app base, then append invite path
    const authBase = baseUrl.replace(/\/login$/, '');
    return `${authBase}/invite/${token}`;
  }

  private async getProfessionalName(professionalId: string): Promise<string> {
    const results = await this.db
      .select({ name: user.name })
      .from(user)
      .where(eq(user.id, professionalId))
      .limit(1);
    return results[0]?.name || 'Your advisor';
  }

  private async sendInvitationEmail(params: {
    to: string;
    firstName: string;
    professionalName: string;
    message?: string | null;
    token: string;
  }) {
    const acceptUrl = this.buildAcceptUrl(params.token);
    try {
      await this.emailSender.send({
        to: params.to,
        subject: `${params.professionalName} has invited you to Xcape Tools`,
        html: clientInvitationHtml({
          firstName: params.firstName,
          professionalName: params.professionalName,
          message: params.message,
          acceptUrl,
        }),
        text: clientInvitationText({
          firstName: params.firstName,
          professionalName: params.professionalName,
          message: params.message,
          acceptUrl,
        }),
      });
      this.logger.log(`Invitation email sent to ${params.to}`);
    } catch (error) {
      this.logger.error(`Failed to send invitation email to ${params.to}`, error);
    }
  }

  async createInvitation(
    professionalId: string,
    dto: CreateClientInvitationDto,
  ) {
    // Check for existing pending invitation for this email from this professional
    const existing = await this.db
      .select({ id: clientInvitation.id })
      .from(clientInvitation)
      .where(
        and(
          eq(clientInvitation.professionalId, professionalId),
          eq(clientInvitation.email, dto.email),
          eq(clientInvitation.status, 'pending'),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException(
        'A pending invitation already exists for this email',
      );
    }

    const id = uuidv7();
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days expiry

    await this.db.insert(clientInvitation).values({
      id,
      professionalId,
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phoneNumber: dto.phoneNumber ?? null,
      country: dto.country ?? null,
      addressStreet: dto.addressStreet ?? null,
      addressCity: dto.addressCity ?? null,
      addressState: dto.addressState ?? null,
      addressPostalCode: dto.addressPostalCode ?? null,
      marriedStatus: dto.marriedStatus ?? null,
      clientType: dto.clientType ?? null,
      platforms: JSON.stringify(dto.platforms),
      status: 'pending',
      token,
      message: dto.message ?? null,
      expiresAt,
    });

    this.logger.log(
      `Created client invitation ${id} from professional ${professionalId} to ${dto.email}`,
    );

    const professionalName = await this.getProfessionalName(professionalId);
    await this.sendInvitationEmail({
      to: dto.email,
      firstName: dto.firstName,
      professionalName,
      message: dto.message,
      token,
    });

    return { id, token, status: 'pending', expiresAt };
  }

  async listClients(professionalId: string) {
    return this.db
      .select({
        id: clientProfessional.id,
        clientId: clientProfessional.clientId,
        name: user.name,
        email: user.email,
        image: user.image,
        platforms: clientProfessional.platforms,
        connectedAt: clientProfessional.createdAt,
        // Fields from the original invitation
        firstName: clientInvitation.firstName,
        lastName: clientInvitation.lastName,
        phoneNumber: clientInvitation.phoneNumber,
        country: clientInvitation.country,
        clientType: clientInvitation.clientType,
      })
      .from(clientProfessional)
      .innerJoin(user, eq(clientProfessional.clientId, user.id))
      .leftJoin(
        clientInvitation,
        eq(clientProfessional.invitationId, clientInvitation.id),
      )
      .where(
        and(
          eq(clientProfessional.professionalId, professionalId),
          eq(clientProfessional.status, 'active'),
        ),
      )
      .orderBy(desc(clientProfessional.createdAt));
  }

  async listProfessionals(clientId: string, platform?: string) {
    const results = await this.db
      .select({
        id: clientProfessional.id,
        professionalId: clientProfessional.professionalId,
        name: user.name,
        email: user.email,
        image: user.image,
        platforms: clientProfessional.platforms,
        connectedAt: clientProfessional.createdAt,
      })
      .from(clientProfessional)
      .innerJoin(user, eq(clientProfessional.professionalId, user.id))
      .where(
        and(
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
        ),
      )
      .orderBy(desc(clientProfessional.createdAt));

    if (!platform) return results;

    return results.filter((r) => {
      try {
        const platforms: string[] = JSON.parse(r.platforms);
        return platforms.includes(platform);
      } catch {
        return false;
      }
    });
  }

  async listInvitations(professionalId: string) {
    return this.db
      .select()
      .from(clientInvitation)
      .where(eq(clientInvitation.professionalId, professionalId))
      .orderBy(desc(clientInvitation.createdAt));
  }

  async getInvitation(id: string) {
    const results = await this.db
      .select()
      .from(clientInvitation)
      .where(eq(clientInvitation.id, id))
      .limit(1);

    if (results.length === 0) {
      throw new NotFoundException('Invitation not found');
    }
    return results[0];
  }

  async cancelInvitation(id: string, professionalId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.professionalId !== professionalId) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.status !== 'pending') {
      throw new ConflictException('Only pending invitations can be cancelled');
    }

    await this.db
      .update(clientInvitation)
      .set({ status: 'cancelled' })
      .where(eq(clientInvitation.id, id));

    return { success: true };
  }

  async resendInvitation(id: string, professionalId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.professionalId !== professionalId) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.status !== 'pending') {
      throw new ConflictException('Only pending invitations can be resent');
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.db
      .update(clientInvitation)
      .set({ token, expiresAt, updatedAt: new Date() })
      .where(eq(clientInvitation.id, id));

    this.logger.log(
      `Resent client invitation ${id} from professional ${professionalId} to ${invitation.email}`,
    );

    const professionalName = await this.getProfessionalName(professionalId);
    await this.sendInvitationEmail({
      to: invitation.email,
      firstName: invitation.firstName,
      professionalName,
      message: invitation.message,
      token,
    });

    return { id, token, status: 'pending', expiresAt };
  }

  async getInvitationByToken(token: string) {
    const results = await this.db
      .select()
      .from(clientInvitation)
      .where(eq(clientInvitation.token, token))
      .limit(1);

    if (results.length === 0) {
      throw new NotFoundException('Invitation not found');
    }

    const invitation = results[0];

    if (invitation.status !== 'pending') {
      throw new ConflictException('This invitation is no longer valid');
    }

    if (new Date() > invitation.expiresAt) {
      await this.db
        .update(clientInvitation)
        .set({ status: 'expired' })
        .where(eq(clientInvitation.id, invitation.id));
      throw new ConflictException('This invitation has expired');
    }

    const professionalName = await this.getProfessionalName(
      invitation.professionalId,
    );

    return { ...invitation, professionalName };
  }

  async acceptInvitation(id: string, clientUserId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.status !== 'pending') {
      throw new ConflictException('This invitation is no longer valid');
    }

    if (new Date() > invitation.expiresAt) {
      await this.db
        .update(clientInvitation)
        .set({ status: 'expired' })
        .where(eq(clientInvitation.id, id));
      throw new ConflictException('This invitation has expired');
    }

    // Verify the accepting user's email matches the invitation email
    const [clientUser] = await this.db
      .select({ email: user.email })
      .from(user)
      .where(eq(user.id, clientUserId))
      .limit(1);

    if (!clientUser || clientUser.email.toLowerCase() !== invitation.email.toLowerCase()) {
      throw new ForbiddenException(
        'This invitation was sent to a different email address',
      );
    }

    // Check if relationship already exists
    const existingRelation = await this.db
      .select({ id: clientProfessional.id })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.clientId, clientUserId),
          eq(clientProfessional.professionalId, invitation.professionalId),
        ),
      )
      .limit(1);

    if (existingRelation.length > 0) {
      // Update existing relationship
      await this.db
        .update(clientProfessional)
        .set({
          platforms: invitation.platforms,
          status: 'active',
          invitationId: id,
        })
        .where(eq(clientProfessional.id, existingRelation[0].id));
    } else {
      // Create new relationship
      const relationId = uuidv7();
      await this.db.insert(clientProfessional).values({
        id: relationId,
        clientId: clientUserId,
        professionalId: invitation.professionalId,
        platforms: invitation.platforms,
        status: 'active',
        invitationId: id,
      });
    }

    // Update invitation status
    await this.db
      .update(clientInvitation)
      .set({ status: 'accepted' })
      .where(eq(clientInvitation.id, id));

    this.logger.log(
      `Client ${clientUserId} accepted invitation ${id} from professional ${invitation.professionalId}`,
    );

    return { success: true };
  }

  private async verifyProfessionalClientRelationship(
    professionalId: string,
    clientId: string,
  ) {
    const [relationship] = await this.db
      .select({ id: clientProfessional.id })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.professionalId, professionalId),
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
        ),
      )
      .limit(1);

    if (!relationship) {
      throw new NotFoundException('Client relationship not found');
    }

    return relationship;
  }

  async checkClientPlatformAccess(
    professionalId: string,
    clientId: string,
    platform: string,
  ) {
    await this.verifyProfessionalClientRelationship(professionalId, clientId);

    const planSlug = PLATFORM_TO_PLAN_SLUG[platform];
    if (!planSlug) {
      throw new NotFoundException(`Unknown platform: ${platform}`);
    }

    const hasAccess = await this.subscriptionService.hasAccess(
      clientId,
      planSlug,
    );

    // Look up the most recent reminder for this tuple
    const [lastReminder] = await this.db
      .select({ sentAt: subscriptionReminder.sentAt })
      .from(subscriptionReminder)
      .where(
        and(
          eq(subscriptionReminder.professionalId, professionalId),
          eq(subscriptionReminder.clientId, clientId),
          eq(subscriptionReminder.platform, platform),
        ),
      )
      .orderBy(desc(subscriptionReminder.sentAt))
      .limit(1);

    return {
      hasAccess,
      platform,
      planSlug,
      lastReminderSentAt: lastReminder?.sentAt?.toISOString() ?? null,
    };
  }

  async sendSubscriptionReminder(
    professionalId: string,
    clientId: string,
    platform: string,
  ) {
    await this.verifyProfessionalClientRelationship(professionalId, clientId);

    const planSlug = PLATFORM_TO_PLAN_SLUG[platform];
    if (!planSlug) {
      throw new NotFoundException(`Unknown platform: ${platform}`);
    }

    // Enforce cooldown — check the most recent reminder for this tuple
    const [lastReminder] = await this.db
      .select({ sentAt: subscriptionReminder.sentAt })
      .from(subscriptionReminder)
      .where(
        and(
          eq(subscriptionReminder.professionalId, professionalId),
          eq(subscriptionReminder.clientId, clientId),
          eq(subscriptionReminder.platform, platform),
        ),
      )
      .orderBy(desc(subscriptionReminder.sentAt))
      .limit(1);

    if (lastReminder) {
      const hoursSinceLast =
        (Date.now() - lastReminder.sentAt.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLast < REMINDER_COOLDOWN_HOURS) {
        const hoursRemaining = Math.ceil(
          REMINDER_COOLDOWN_HOURS - hoursSinceLast,
        );
        throw new ConflictException(
          `A reminder was already sent recently. You can send another in ${hoursRemaining} hour${hoursRemaining === 1 ? '' : 's'}.`,
        );
      }
    }

    const [clientUser] = await this.db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, clientId))
      .limit(1);

    if (!clientUser) {
      throw new NotFoundException('Client user not found');
    }

    const professionalName = await this.getProfessionalName(professionalId);
    const platformName = PLATFORM_DISPLAY_NAMES[platform] || platform;
    const billingConfig = PLATFORM_BILLING_CONFIG[platform];
    const baseUrl =
      this.configService.get<string>(billingConfig.urlKey) ||
      billingConfig.defaultUrl;
    // Strip trailing slash and /auth/callback if present
    const cleanBaseUrl = baseUrl
      .replace(/\/auth\/callback$/, '')
      .replace(/\/$/, '');
    const billingUrl = `${cleanBaseUrl}${billingConfig.path}`;

    const clientFirstName = clientUser.name?.split(' ')[0] || 'there';

    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `Action needed: ${professionalName} is requesting ${platformName} access`,
        html: subscriptionReminderHtml({
          clientFirstName,
          professionalName,
          platformName,
          billingUrl,
        }),
        text: subscriptionReminderText({
          clientFirstName,
          professionalName,
          platformName,
          billingUrl,
        }),
      });
      // Record the reminder
      await this.db.insert(subscriptionReminder).values({
        id: uuidv7(),
        professionalId,
        clientId,
        platform,
      });

      this.logger.log(
        `Subscription reminder sent to ${clientUser.email} for platform ${platform}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send subscription reminder to ${clientUser.email}`,
        error,
      );
      throw error;
    }

    return { success: true };
  }

  async getClientPlatforms(
    professionalId: string,
    clientId: string,
  ) {
    const [relationship] = await this.db
      .select({ platforms: clientProfessional.platforms })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.professionalId, professionalId),
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
        ),
      )
      .limit(1);

    if (!relationship) {
      throw new NotFoundException('Client relationship not found');
    }

    // Start with invitation-based platforms (always present)
    const platformsSet = new Set<string>(
      JSON.parse(relationship.platforms || '[]'),
    );

    // Also check oauth_access_token for independently signed-up platforms
    const tokens = await this.db
      .select({ clientId: oauthAccessToken.clientId })
      .from(oauthAccessToken)
      .where(
        and(
          eq(oauthAccessToken.userId, clientId),
          inArray(oauthAccessToken.clientId, ALL_OAUTH_CLIENT_IDS),
        ),
      );

    for (const token of tokens) {
      if (token.clientId) {
        const platform = OAUTH_CLIENT_TO_PLATFORM[token.clientId];
        if (platform) platformsSet.add(platform);
      }
    }

    return { platforms: Array.from(platformsSet) };
  }

  async introducePlatform(
    professionalId: string,
    clientId: string,
    platform: string,
    message: string,
  ) {
    await this.verifyProfessionalClientRelationship(professionalId, clientId);

    const platformName = PLATFORM_DISPLAY_NAMES[platform];
    if (!platformName) {
      throw new NotFoundException(`Unknown platform: ${platform}`);
    }

    // Enforce cooldown
    const [lastIntroduction] = await this.db
      .select({ sentAt: platformIntroduction.sentAt })
      .from(platformIntroduction)
      .where(
        and(
          eq(platformIntroduction.professionalId, professionalId),
          eq(platformIntroduction.clientId, clientId),
          eq(platformIntroduction.platform, platform),
        ),
      )
      .orderBy(desc(platformIntroduction.sentAt))
      .limit(1);

    if (lastIntroduction) {
      const hoursSinceLast =
        (Date.now() - lastIntroduction.sentAt.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLast < REMINDER_COOLDOWN_HOURS) {
        const hoursRemaining = Math.ceil(
          REMINDER_COOLDOWN_HOURS - hoursSinceLast,
        );
        throw new ConflictException(
          `An introduction was already sent recently. You can send another in ${hoursRemaining} hour${hoursRemaining === 1 ? '' : 's'}.`,
        );
      }
    }

    const [clientUser] = await this.db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, clientId))
      .limit(1);

    if (!clientUser) {
      throw new NotFoundException('Client user not found');
    }

    const professionalName = await this.getProfessionalName(professionalId);
    const billingConfig = PLATFORM_BILLING_CONFIG[platform];
    const baseUrl =
      this.configService.get<string>(billingConfig.urlKey) ||
      billingConfig.defaultUrl;
    const platformUrl = baseUrl
      .replace(/\/auth\/callback$/, '')
      .replace(/\/$/, '');

    const clientFirstName = clientUser.name?.split(' ')[0] || 'there';

    try {
      await this.emailSender.send({
        to: clientUser.email,
        subject: `${professionalName} recommends ${platformName}`,
        html: platformIntroductionHtml({
          clientFirstName,
          professionalName,
          platformName,
          platformUrl,
          customMessage: message,
        }),
        text: platformIntroductionText({
          clientFirstName,
          professionalName,
          platformName,
          platformUrl,
          customMessage: message,
        }),
      });

      await this.db.insert(platformIntroduction).values({
        id: uuidv7(),
        professionalId,
        clientId,
        platform,
      });

      this.logger.log(
        `Platform introduction sent to ${clientUser.email} for platform ${platform}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send platform introduction to ${clientUser.email}`,
        error,
      );
      throw error;
    }

    return { success: true };
  }

  async requestPlatformAccess(
    clientId: string,
    professionalId: string,
    platform: string,
  ) {
    // Verify the relationship exists
    const [relationship] = await this.db
      .select({ id: clientProfessional.id })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.professionalId, professionalId),
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
        ),
      )
      .limit(1);

    if (!relationship) {
      throw new NotFoundException('Professional relationship not found');
    }

    const platformName = PLATFORM_DISPLAY_NAMES[platform];
    if (!platformName) {
      throw new NotFoundException(`Unknown platform: ${platform}`);
    }

    // Get professional's email
    const [professional] = await this.db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, professionalId))
      .limit(1);

    if (!professional) {
      throw new NotFoundException('Professional not found');
    }

    // Get client info
    const [clientUser] = await this.db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, clientId))
      .limit(1);

    if (!clientUser) {
      throw new NotFoundException('Client not found');
    }

    const advisorPortalUrl =
      this.configService.get<string>('XCAPE_ADVISOR_APP_REDIRECT_URL')?.replace(/\/auth\/callback$/, '').replace(/\/$/, '') ||
      'http://localhost:3004';

    const professionalFirstName = professional.name?.split(' ')[0] || 'there';

    try {
      await this.emailSender.send({
        to: professional.email,
        subject: `${clientUser.name || clientUser.email} requests access to ${platformName}`,
        html: platformAccessRequestHtml({
          professionalFirstName,
          clientName: clientUser.name || clientUser.email,
          clientEmail: clientUser.email,
          platformName,
          advisorPortalUrl,
        }),
        text: platformAccessRequestText({
          professionalFirstName,
          clientName: clientUser.name || clientUser.email,
          clientEmail: clientUser.email,
          platformName,
          advisorPortalUrl,
        }),
      });

      this.logger.log(
        `Platform access request sent to ${professional.email} from client ${clientUser.email} for ${platform}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send platform access request to ${professional.email}`,
        error,
      );
      throw error;
    }

    return { success: true };
  }
}
