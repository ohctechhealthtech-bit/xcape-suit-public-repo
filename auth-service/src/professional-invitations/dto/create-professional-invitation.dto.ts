import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateProfessionalInvitationDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  professionalName: string;

  @IsEnum(['renounce_right', 'xcape_networth', 'xcape_valuate'])
  platform: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}
