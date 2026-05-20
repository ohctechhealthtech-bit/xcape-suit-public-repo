import { Injectable } from '@nestjs/common';
import { ZoomService } from './zoom.service';

export type MeetingPlatform =
  | 'zoom'
  | 'google_meet'
  | 'microsoft_teams'
  | 'other';

interface CreateMeetingParams {
  topic: string;
  startTime: string;
  durationMinutes: number;
  timezone: string;
}

interface MeetingResult {
  meetingLink: string;
  meetingId: string;
}

@Injectable()
export class MeetingPlatformFactory {
  constructor(private readonly zoomService: ZoomService) {}

  async createMeeting(
    platform: MeetingPlatform,
    params: CreateMeetingParams,
  ): Promise<MeetingResult> {
    switch (platform) {
      case 'zoom':
        return this.zoomService.createMeeting(params);
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  async deleteMeeting(
    platform: MeetingPlatform,
    meetingId: string,
  ): Promise<void> {
    switch (platform) {
      case 'zoom':
        return this.zoomService.deleteMeeting(meetingId);
      default:
        break;
    }
  }
}
