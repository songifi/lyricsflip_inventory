import { IsObject } from 'class-validator';

export class UpdateCompanySettingsDto {
  @IsObject()
  settings: Record<string, unknown>;
}
