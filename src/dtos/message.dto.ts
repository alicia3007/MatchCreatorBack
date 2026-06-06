import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty()
  @IsString()
  conversationId!: string;

  @ApiProperty()
  @IsString()
  senderId!: string;

  @ApiProperty()
  @IsString()
  senderName!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  senderAvatar?: string;

  @ApiProperty()
  @IsString()
  text!: string;
}
