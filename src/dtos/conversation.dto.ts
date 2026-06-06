import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ConversationParticipantDto {
  @ApiProperty()
  @IsString()
  id!: string;

  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsString()
  avatar!: string;

  @ApiProperty({ enum: ['creator', 'company', 'system'] })
  @IsEnum(['creator', 'company', 'system'])
  type!: 'creator' | 'company' | 'system';
}

// POST /api/conversations
export class CreateConversationDto {
  @ApiProperty({ type: [ConversationParticipantDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConversationParticipantDto)
  participants!: ConversationParticipantDto[];
}

// POST /api/conversations/get-or-create
export class GetOrCreateConversationDto {
  @ApiProperty()
  @IsString()
  currentUserId!: string;

  @ApiProperty({ enum: ['creator', 'company'] })
  @IsEnum(['creator', 'company'])
  currentUserType!: 'creator' | 'company';

  @ApiProperty()
  @IsString()
  otherUserId!: string;

  @ApiProperty({ enum: ['creator', 'company'] })
  @IsEnum(['creator', 'company'])
  otherUserType!: 'creator' | 'company';
}
