import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateClientInvitationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  addressStreet?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  addressCity?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  addressState?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  addressPostalCode?: string;

  @IsOptional()
  @IsEnum(['single', 'married', 'divorced', 'widowed'])
  marriedStatus?: string;

  @IsOptional()
  @IsEnum(['individual', 'business', 'trust'])
  clientType?: string;

  @IsArray()
  @IsString({ each: true })
  platforms: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}
