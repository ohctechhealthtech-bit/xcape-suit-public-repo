import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { DATABASE_CONNECTION } from '../database/database-connection';
import { professionalRequest } from './schema';
import * as authSchema from '../auth/schema';
import {
  createEmailSender,
  professionalRequestNotificationHtml,
  professionalRequestNotificationText,
  professionalRequestApprovedHtml,
  professionalRequestApprovedText,
  professionalRequestRejectedHtml,
  professionalRequestRejectedText,
  EmailSender,
} from '../email';
import { CreateProfessionalRequestDto } from './dto/create-professional-request.dto';

@Injectable()
export class ProfessionalRequestsService {
  private readonly logger = new Logger(ProfessionalRequestsService.name);
  private readonly emailSender: EmailSender;

  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
    private readonly configService: ConfigService,
  ) {
    this.emailSender = createEmailSender(configService);
  }

  async createRequest(dto: CreateProfessionalRequestDto) {
    // Check email uniqueness in user table
    const existingUser = await this.db
      .select({ id: authSchema.user.id })
      .from(authSchema.user)
      .where(eq(authSchema.user.email, dto.email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new ConflictException('An account with this email already exists');
    }

    // Check email uniqueness in pending requests
    const existingRequest = await this.db
      .select({ id: professionalRequest.id })
      .from(professionalRequest)
      .where(
        and(
          eq(professionalRequest.email, dto.email),
          eq(professionalRequest.status, 'pending'),
        ),
      )
      .limit(1);

    if (existingRequest.length > 0) {
      throw new ConflictException(
        'A pending request with this email already exists',
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const id = uuidv7();
    await this.db.insert(professionalRequest).values({
      id,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phoneNumber: dto.phoneNumber,
      country: dto.country,
      professionalType: dto.professionalType,
      licenseNumber: dto.licenseNumber ?? null,
      firmName: dto.firmName,
      yearsOfExperience: dto.yearsOfExperience,
      hashedPassword,
      status: 'pending',
    });

    // Send admin notification
    const adminEmail = this.configService.get<string>(
      'ADMIN_NOTIFICATION_EMAIL',
    );
    if (adminEmail) {
      try {
        await this.emailSender.send({
          to: adminEmail,
          subject: 'New Professional Request - Xcape Tools',
          html: professionalRequestNotificationHtml({
            firstName: dto.firstName,
            lastName: dto.lastName,
            email: dto.email,
            phoneNumber: dto.phoneNumber,
            professionalType: dto.professionalType,
            firmName: dto.firmName,
            licenseNumber: dto.licenseNumber,
            yearsOfExperience: dto.yearsOfExperience,
          }),
          text: professionalRequestNotificationText({
            firstName: dto.firstName,
            lastName: dto.lastName,
            email: dto.email,
            phoneNumber: dto.phoneNumber,
            professionalType: dto.professionalType,
            firmName: dto.firmName,
            licenseNumber: dto.licenseNumber,
            yearsOfExperience: dto.yearsOfExperience,
          }),
        });
      } catch (error) {
        this.logger.error('Failed to send admin notification email', error);
      }
    }

    return { id, status: 'pending' };
  }

  async listRequests(status?: string) {
    if (status) {
      return this.db
        .select()
        .from(professionalRequest)
        .where(
          eq(
            professionalRequest.status,
            status as 'pending' | 'approved' | 'rejected',
          ),
        )
        .orderBy(professionalRequest.createdAt);
    }
    return this.db
      .select()
      .from(professionalRequest)
      .orderBy(professionalRequest.createdAt);
  }

  async getRequest(id: string) {
    const results = await this.db
      .select()
      .from(professionalRequest)
      .where(eq(professionalRequest.id, id))
      .limit(1);

    if (results.length === 0) {
      throw new NotFoundException('Professional request not found');
    }
    return results[0];
  }

  async approveRequest(id: string, reviewedBy: string) {
    const request = await this.getRequest(id);

    if (request.status !== 'pending') {
      throw new ConflictException('Request has already been processed');
    }

    // Create user in user table
    const userId = uuidv7();
    const name = `${request.firstName} ${request.lastName}`;

    await this.db.insert(authSchema.user).values({
      id: userId,
      name,
      email: request.email,
      emailVerified: true,
      role: 'professional',
      firstName: request.firstName,
      lastName: request.lastName,
      phoneNumber: request.phoneNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create account row with credential provider
    const accountId = uuidv7();
    await this.db.insert(authSchema.account).values({
      id: accountId,
      accountId: userId,
      providerId: 'credential',
      userId: userId,
      password: request.hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Update request status
    await this.db
      .update(professionalRequest)
      .set({
        status: 'approved',
        reviewedAt: new Date(),
        reviewedBy,
      })
      .where(eq(professionalRequest.id, id));

    // Send approval email
    const baseLoginUrl =
      this.configService.get<string>('AUTH_LOGIN_PAGE_URL') || '';
    const clientId = this.configService.get<string>('ADVISOR_CLIENT_ID') || '';
    const redirectUri =
      this.configService.get<string>('ADVISOR_REDIRECT_URI') || '';
    const state = JSON.stringify({ returnTo: '/' });
    const loginUrl = `${baseLoginUrl}?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}`;
    try {
      await this.emailSender.send({
        to: request.email,
        subject: 'Your Professional Account Has Been Approved - Xcape Tools',
        html: professionalRequestApprovedHtml({
          firstName: request.firstName,
          loginUrl,
        }),
        text: professionalRequestApprovedText({
          firstName: request.firstName,
          loginUrl,
        }),
      });
    } catch (error) {
      this.logger.error('Failed to send approval email', error);
    }

    return { success: true };
  }

  async rejectRequest(id: string, reviewedBy: string, reason?: string) {
    const request = await this.getRequest(id);

    if (request.status !== 'pending') {
      throw new ConflictException('Request has already been processed');
    }

    await this.db
      .update(professionalRequest)
      .set({
        status: 'rejected',
        rejectionReason: reason || null,
        reviewedAt: new Date(),
        reviewedBy,
      })
      .where(eq(professionalRequest.id, id));

    // Send rejection email
    try {
      await this.emailSender.send({
        to: request.email,
        subject: 'Professional Account Request Update - Xcape Tools',
        html: professionalRequestRejectedHtml({
          firstName: request.firstName,
          reason,
        }),
        text: professionalRequestRejectedText({
          firstName: request.firstName,
          reason,
        }),
      });
    } catch (error) {
      this.logger.error('Failed to send rejection email', error);
    }

    return { success: true };
  }
}
