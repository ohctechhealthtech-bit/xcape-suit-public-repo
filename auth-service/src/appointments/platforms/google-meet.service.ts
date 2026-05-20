import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

@Injectable()
export class GoogleMeetService {
  private readonly logger = new Logger(GoogleMeetService.name);

  constructor(private readonly configService: ConfigService) {}

  private getAuth() {
    const email = this.configService.get<string>(
      'GOOGLE_SERVICE_ACCOUNT_EMAIL',
    );
    const privateKey = this.configService.get<string>(
      'GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY',
    );

    if (!email || !privateKey) {
      throw new Error('Google service account credentials not configured');
    }

    return new google.auth.JWT({
      email,
      key: privateKey.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/meetings.space.created'],
    });
  }

  async createMeeting(_params: {
    topic: string;
    startTime: string;
    durationMinutes: number;
    timezone: string;
  }): Promise<{ meetingLink: string; meetingId: string }> {
    const auth = this.getAuth();
    const meet = google.meet({ version: 'v2', auth });

    const space = await meet.spaces.create({
      requestBody: {},
    });

    const meetingUri = space.data.meetingUri;
    const spaceName = space.data.name;

    if (!meetingUri || !spaceName) {
      this.logger.error('Google Meet space creation returned no URI');
      throw new Error('Failed to generate Google Meet link');
    }

    return {
      meetingLink: meetingUri,
      meetingId: spaceName,
    };
  }

  async deleteMeeting(meetingId: string): Promise<void> {
    try {
      const auth = this.getAuth();
      const meet = google.meet({ version: 'v2', auth });

      await meet.spaces.endActiveConference({
        name: meetingId,
      });
    } catch (error) {
      this.logger.error(`Failed to end Google Meet space: ${error}`);
    }
  }
}
