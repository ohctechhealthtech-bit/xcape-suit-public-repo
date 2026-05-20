import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export enum ProfessionalType {
  CPA = 'cpa',
  INTERNATIONAL_TAX_ATTORNEY = 'international_tax_attorney',
  CROSS_BORDER_TAX_SPECIALIST = 'cross_border_tax_specialist',
  IMMIGRATION_ATTORNEY = 'immigration_attorney',
  ESTATE_PLANNER = 'estate_planner',
}

export class CreateProfessionalRequestDto {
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

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2)
  country: string;

  @IsEnum(ProfessionalType)
  professionalType: ProfessionalType;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  licenseNumber?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  firmName: string;

  @IsInt()
  @Min(0)
  yearsOfExperience: number;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
