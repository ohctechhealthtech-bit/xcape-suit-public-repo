import { IsString, IsIn, MaxLength } from 'class-validator';

export class IntroducePlatformDto {
  @IsString()
  @IsIn(['renounce_right', 'xcape_networth', 'xcape_valuate'])
  platform: string;

  @IsString()
  @MaxLength(1000)
  message: string;
}
