import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateUserSettingsDto {
  @ApiProperty({ required: false, example: 'es' })
  @IsOptional()
  @IsString()
  language?: string;
}
