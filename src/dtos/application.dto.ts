import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty()
  @IsString()
  campaignId!: string;

  @ApiProperty()
  @IsString()
  creatorId!: string;

  @ApiProperty()
  @IsString()
  creatorName!: string;
}

export class UpdateApplicationStatusDto {
  @ApiProperty({
    enum: ['sent', 'reviewing', 'accepted', 'confirmed', 'rejected'],
  })
  @IsEnum(['sent', 'reviewing', 'accepted', 'confirmed', 'rejected'])
  status!: 'sent' | 'reviewing' | 'accepted' | 'confirmed' | 'rejected';
}
