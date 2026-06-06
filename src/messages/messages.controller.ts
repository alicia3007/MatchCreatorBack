import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { RequestUser } from '../common/request-user.interface';
import { CreateMessageDto } from '../dtos/message.dto';
import { MessageResponse, MessagesService } from './messages.service';

@ApiTags('messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send message to a conversation' })
  async sendMessage(
    @Req() req: { user: RequestUser },
    @Body() dto: CreateMessageDto,
  ): Promise<MessageResponse> {
    return this.messagesService.sendMessage(
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  // Ruta estática ANTES de rutas con parámetros
  @Post('system')
  @ApiOperation({ summary: 'Send system message (internal use)' })
  async sendSystemMessage(
    @Body() body: { conversationId: string; text: string },
  ): Promise<MessageResponse> {
    return this.messagesService.sendSystemMessage(
      body.conversationId,
      body.text,
    );
  }
}
