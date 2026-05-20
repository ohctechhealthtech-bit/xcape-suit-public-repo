/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and, desc, sql } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { randomBytes } from 'crypto';
import { DATABASE_CONNECTION } from '../database/database-connection';
import { professionalInvitation } from './schema';
import { clientProfessional } from '../client-invitations/schema';
import { CreateProfessionalInvitationDto } from './dto/create-professional-invitation.dto';
import { user } from '../auth/schema';
import { createEmailSender, type EmailSender } from '../email';
import {
  professionalInvitationHtml,
  professionalInvitationText,
} from '../email/templates/professional-invitation';

@Injectable()
export class ProfessionalInvitationsService {
  private readonly logger = new Logger(ProfessionalInvitationsService.name);
  private readonly emailSender: EmailSender;

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
    private readonly configService: ConfigService,
  ) {
    this.emailSender = createEmailSender(configService);
  }

  private buildAcceptUrl(token: string): string {
    const advisorUrl =
      this.configService.get<string>('XCAPE_ADVISOR_URL') ||
      'http://localhost:3004';
    return `${advisorUrl}/accept-professional-invite/${token}`;
  }

  private async getClientName(clientId: string): Promise<string> {
    const results = await this.db
      .select({ name: user.name })
      .from(user)
      .where(eq(user.id, clientId))
      .limit(1);
    return results[0]?.name || 'Your client';
  }

  private async countActiveProfessionalsForPlatform(
    clientId: string,
    platform: string,
  ): Promise<number> {
    // Count active client_professional records for this client where platforms JSON includes the target platform
    const activeResults = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
          sql`${clientProfessional.platforms}::jsonb @> ${JSON.stringify([platform])}::jsonb`,
        ),
      );

    // Count pending professional_invitation records for same client+platform
    const pendingResults = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(professionalInvitation)
      .where(
        and(
          eq(professionalInvitation.clientId, clientId),
          eq(professionalInvitation.platform, platform),
          eq(professionalInvitation.status, 'pending'),
        ),
      );

    const activeCount = Number(activeResults[0]?.count ?? 0);
    const pendingCount = Number(pendingResults[0]?.count ?? 0);
    return activeCount + pendingCount;
  }

  async createInvitation(
    clientId: string,
    dto: CreateProfessionalInvitationDto,
  ) {
    // Enforce max 2 professionals per platform
    const currentCount = await this.countActiveProfessionalsForPlatform(
      clientId,
      dto.platform,
    );
    if (currentCount >= 2) {
      throw new BadRequestException(
        `You already have the maximum number of professionals (2) for this platform`,
      );
    }

    // Check for duplicate pending invitation (same email + clientId + platform)
    const existingPending = await this.db
      .select({ id: professionalInvitation.id })
      .from(professionalInvitation)
      .where(
        and(
          eq(professionalInvitation.clientId, clientId),
          eq(professionalInvitation.email, dto.email),
          eq(professionalInvitation.platform, dto.platform),
          eq(professionalInvitation.status, 'pending'),
        ),
      )
      .limit(1);

    if (existingPending.length > 0) {
      throw new ConflictException(
        'A pending invitation already exists for this email and platform',
      );
    }

    // Check if already connected for this specific platform
    const connectedProfessional = await this.db
      .select({ id: clientProfessional.id })
      .from(clientProfessional)
      .innerJoin(user, eq(clientProfessional.professionalId, user.id))
      .where(
        and(
          eq(clientProfessional.clientId, clientId),
          eq(clientProfessional.status, 'active'),
          eq(user.email, dto.email),
          sql`${clientProfessional.platforms}::jsonb @> ${JSON.stringify([dto.platform])}::jsonb`,
        ),
      )
      .limit(1);

    if (connectedProfessional.length > 0) {
      throw new ConflictException(
        'You are already connected with this professional for this platform',
      );
    }

    const id = uuidv7();
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days expiry

    await this.db.insert(professionalInvitation).values({
      id,
      clientId,
      email: dto.email,
      professionalName: dto.professionalName,
      platform: dto.platform,
      status: 'pending',
      token,
      message: dto.message ?? null,
      expiresAt,
    });

    this.logger.log(
      `Created professional invitation ${id} from client ${clientId} to ${dto.email}`,
    );

    const clientName = await this.getClientName(clientId);
    const acceptUrl = this.buildAcceptUrl(token);

    try {
      await this.emailSender.send({
        to: dto.email,
        subject: `${clientName} has invited you to connect on Xcape Tools`,
        html: professionalInvitationHtml({
          professionalName: dto.professionalName,
          clientName,
          message: dto.message,
          acceptUrl,
        }),
        text: professionalInvitationText({
          professionalName: dto.professionalName,
          clientName,
          message: dto.message,
          acceptUrl,
        }),
      });
      this.logger.log(`Professional invitation email sent to ${dto.email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send professional invitation email to ${dto.email}`,
        error,
      );
    }

    return { id, token, status: 'pending', expiresAt };
  }

  async listInvitations(clientId: string) {
    return this.db
      .select()
      .from(professionalInvitation)
      .where(eq(professionalInvitation.clientId, clientId))
      .orderBy(desc(professionalInvitation.createdAt));
  }

  async getInvitation(id: string) {
    const results = await this.db
      .select()
      .from(professionalInvitation)
      .where(eq(professionalInvitation.id, id))
      .limit(1);

    if (results.length === 0) {
      throw new NotFoundException('Invitation not found');
    }
    return results[0];
  }

  async listPendingForProfessional(professionalUserId: string) {
    // Look up the professional's email
    const [professionalUser] = await this.db
      .select({ email: user.email })
      .from(user)
      .where(eq(user.id, professionalUserId))
      .limit(1);

    if (!professionalUser) {
      return [];
    }

    // Find all pending invitations matching this email, with client name
    const results = await this.db
      .select({
        id: professionalInvitation.id,
        clientId: professionalInvitation.clientId,
        platform: professionalInvitation.platform,
        message: professionalInvitation.message,
        token: professionalInvitation.token,
        expiresAt: professionalInvitation.expiresAt,
        createdAt: professionalInvitation.createdAt,
        clientName: user.name,
      })
      .from(professionalInvitation)
      .innerJoin(user, eq(professionalInvitation.clientId, user.id))
      .where(
        and(
          sql`LOWER(${professionalInvitation.email}) = LOWER(${professionalUser.email})`,
          eq(professionalInvitation.status, 'pending'),
          sql`${professionalInvitation.expiresAt} > NOW()`,
        ),
      )
      .orderBy(desc(professionalInvitation.createdAt));

    return results;
  }

  async getInvitationByToken(token: string) {
    const results = await this.db
      .select()
      .from(professionalInvitation)
      .where(eq(professionalInvitation.token, token))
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
        .update(professionalInvitation)
        .set({ status: 'expired' })
        .where(eq(professionalInvitation.id, invitation.id));
      throw new ConflictException('This invitation has expired');
    }

    const clientName = await this.getClientName(invitation.clientId);

    return { ...invitation, clientName };
  }

  async acceptInvitation(id: string, professionalUserId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.status !== 'pending') {
      throw new ConflictException('This invitation is no longer valid');
    }

    if (new Date() > invitation.expiresAt) {
      await this.db
        .update(professionalInvitation)
        .set({ status: 'expired' })
        .where(eq(professionalInvitation.id, id));
      throw new ConflictException('This invitation has expired');
    }

    // Verify the accepting user's email matches the invitation email
    const [professionalUser] = await this.db
      .select({ email: user.email, role: user.role })
      .from(user)
      .where(eq(user.id, professionalUserId))
      .limit(1);

    if (
      !professionalUser ||
      professionalUser.email.toLowerCase() !== invitation.email.toLowerCase()
    ) {
      throw new ForbiddenException(
        'This invitation was sent to a different email address',
      );
    }

    // Verify user has role='professional' or role='both'
    if (
      professionalUser.role !== 'professional' &&
      professionalUser.role !== 'both'
    ) {
      throw new ForbiddenException(
        'You must be an approved professional to accept this invitation. Please submit a professional access request first.',
      );
    }

    // Create or update client_professional record (merge platform into platforms JSON array)
    const existingRelation = await this.db
      .select({
        id: clientProfessional.id,
        platforms: clientProfessional.platforms,
      })
      .from(clientProfessional)
      .where(
        and(
          eq(clientProfessional.clientId, invitation.clientId),
          eq(clientProfessional.professionalId, professionalUserId),
        ),
      )
      .limit(1);

    if (existingRelation.length > 0) {
      // Merge platform into existing platforms JSON array
      const existing = existingRelation[0];
      const existingPlatforms: string[] = JSON.parse(
        existing.platforms || '[]',
      );
      if (!existingPlatforms.includes(invitation.platform)) {
        existingPlatforms.push(invitation.platform);
      }
      await this.db
        .update(clientProfessional)
        .set({
          platforms: JSON.stringify(existingPlatforms),
          status: 'active',
        })
        .where(eq(clientProfessional.id, existing.id));
    } else {
      // Create new relationship
      const relationId = uuidv7();
      await this.db.insert(clientProfessional).values({
        id: relationId,
        clientId: invitation.clientId,
        professionalId: professionalUserId,
        platforms: JSON.stringify([invitation.platform]),
        status: 'active',
      });
    }

    // Update invitation status to 'accepted'
    await this.db
      .update(professionalInvitation)
      .set({ status: 'accepted' })
      .where(eq(professionalInvitation.id, id));

    this.logger.log(
      `Professional ${professionalUserId} accepted invitation ${id} from client ${invitation.clientId}`,
    );

    return { success: true };
  }

  async cancelInvitation(id: string, clientId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.clientId !== clientId) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.status !== 'pending') {
      throw new ConflictException('Only pending invitations can be cancelled');
    }

    await this.db
      .update(professionalInvitation)
      .set({ status: 'cancelled' })
      .where(eq(professionalInvitation.id, id));

    return { success: true };
  }

  async resendInvitation(id: string, clientId: string) {
    const invitation = await this.getInvitation(id);

    if (invitation.clientId !== clientId) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.status !== 'pending' && invitation.status !== 'expired') {
      throw new ConflictException(
        'Only pending or expired invitations can be resent',
      );
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.db
      .update(professionalInvitation)
      .set({ token, expiresAt, status: 'pending', updatedAt: new Date() })
      .where(eq(professionalInvitation.id, id));

    this.logger.log(
      `Resent professional invitation ${id} from client ${clientId} to ${invitation.email}`,
    );

    const clientName = await this.getClientName(clientId);
    const acceptUrl = this.buildAcceptUrl(token);

    try {
      await this.emailSender.send({
        to: invitation.email,
        subject: `${clientName} has invited you to connect on Xcape Tools`,
        html: professionalInvitationHtml({
          professionalName: invitation.professionalName,
          clientName,
          message: invitation.message,
          acceptUrl,
        }),
        text: professionalInvitationText({
          professionalName: invitation.professionalName,
          clientName,
          message: invitation.message,
          acceptUrl,
        }),
      });
      this.logger.log(
        `Resent professional invitation email to ${invitation.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to resend professional invitation email to ${invitation.email}`,
        error,
      );
    }

    return { id, token, status: 'pending', expiresAt };
  }
}
