import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface MsTokenResponse {
  access_token: string;
  expires_in: number;
}

interface MsOnlineMeetingResponse {
  id: string;
  joinWebUrl: string;
}

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);
  private accessToken: string | null = null;
  private tokenExpiresAt = 0;

  constructor(private readonly configService: ConfigService) {}

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const tenantId = this.configService.get<string>('MS_TENANT_ID');
    const clientId = this.configService.get<string>('MS_CLIENT_ID');
    const clientSecret = this.configService.get<string>('MS_CLIENT_SECRET');

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error('Microsoft Teams credentials not configured');
    }

    const res = await fetch(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          scope: 'https://graph.microsoft.com/.default',
          grant_type: 'client_credentials',
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`MS token request failed: ${text}`);
      throw new Error('Failed to get Microsoft access token');
    }

    const data: MsTokenResponse = await res.json();
    this.accessToken = data.access_token;
    this.tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
    return this.accessToken;
  }

  async createMeeting(params: {
    topic: string;
    startTime: string;
    durationMinutes: number;
  }): Promise<{ meetingLink: string; meetingId: string }> {
    const token = await this.getAccessToken();
    const organizerUserId = this.configService.get<string>(
      'MS_ORGANIZER_USER_ID',
    );

    if (!organizerUserId) {
      throw new Error('MS_ORGANIZER_USER_ID not configured');
    }

    const startDate = new Date(params.startTime);
    const endDate = new Date(
      startDate.getTime() + params.durationMinutes * 60 * 1000,
    );

    const res = await fetch(
      `https://graph.microsoft.com/v1.0/users/${organizerUserId}/onlineMeetings`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: params.topic,
          startDateTime: startDate.toISOString(),
          endDateTime: endDate.toISOString(),
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`MS Teams create meeting failed: ${text}`);
      throw new Error('Failed to create Microsoft Teams meeting');
    }

    const data: MsOnlineMeetingResponse = await res.json();
    return {
      meetingLink: data.joinWebUrl,
      meetingId: data.id,
    };
  }

  async deleteMeeting(meetingId: string): Promise<void> {
    try {
      const token = await this.getAccessToken();
      const organizerUserId = this.configService.get<string>(
        'MS_ORGANIZER_USER_ID',
      );

      if (!organizerUserId) return;

      const res = await fetch(
        `https://graph.microsoft.com/v1.0/users/${organizerUserId}/onlineMeetings/${meetingId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok && res.status !== 404) {
        this.logger.error(`MS Teams delete meeting failed: ${res.status}`);
      }
    } catch (error) {
      this.logger.error(`Failed to delete Teams meeting: ${error}`);
    }
  }
}
