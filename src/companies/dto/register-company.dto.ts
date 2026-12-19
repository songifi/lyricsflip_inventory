import {
  IsEmail,
  IsNotEmpty,
  IsObject,
  IsOptional,
  MaxLength,
  Matches,
} from 'class-validator';

export class RegisterCompanyDto {
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @IsNotEmpty()
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase alphanumeric with hyphens',
  })
  slug: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsObject()
  settings?: Record<string, unknown>;
}
