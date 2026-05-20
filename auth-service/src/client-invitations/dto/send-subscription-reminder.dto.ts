import { IsString, IsIn } from 'class-validator';

export class SendSubscriptionReminderDto {
  @IsString()
  @IsIn(['renounce_right', 'xcape_networth', 'xcape_valuate'])
  platform: string;
}
