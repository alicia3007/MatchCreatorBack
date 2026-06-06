import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty()
  @IsString()
  userId!: string;

  @ApiProperty({
    enum: ['application', 'accepted', 'rejected'],
  })
  @IsEnum(['application', 'accepted', 'rejected'])
  type!: 'application' | 'accepted' | 'rejected';

  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  message!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  campaignId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  campaignName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  creatorName?: string;
}
