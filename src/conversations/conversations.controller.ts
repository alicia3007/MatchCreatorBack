import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { RequestUser } from '../common/request-user.interface';
import {
  CreateConversationDto,
  GetOrCreateConversationDto,
} from '../dtos/conversation.dto';
import {
  ConversationResponse,
  ConversationsService,
} from './conversations.service';
import { MessageResponse, MessagesService } from '../messages/messages.service';

@ApiTags('conversations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('conversations')
export class ConversationsController {
  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly messagesService: MessagesService, // NUEVO
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get my conversations' })
  getMyConversations(
    @Req() req: { user: RequestUser },
  ): Promise<ConversationResponse[]> {
    return this.conversationsService.getMyConversations(
      req.user.userId,
      req.user.role,
    );
  }

  // Rutas estáticas ANTES de rutas con parámetros
  @Post('get-or-create')
  @ApiOperation({ summary: 'Get or create conversation by user ids' })
  getOrCreateConversation(
    @Req() req: { user: RequestUser },
    @Body() dto: GetOrCreateConversationDto,
  ): Promise<ConversationResponse> {
    return this.conversationsService.getOrCreateConversation(
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages from a conversation' })
  getMessagesByConversation(
    @Req() req: { user: RequestUser },
    @Param('id') conversationId: string,
  ): Promise<MessageResponse[]> {
    return this.messagesService.getMessagesByConversation(
      conversationId,
      req.user.userId,
      req.user.role,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation by id' })
  getConversationById(
    @Req() req: { user: RequestUser },
    @Param('id') conversationId: string,
  ): Promise<ConversationResponse> {
    return this.conversationsService.getConversationById(
      conversationId,
      req.user.userId,
      req.user.role,
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create conversation with participants array' })
  createConversation(
    @Req() req: { user: RequestUser },
    @Body() dto: CreateConversationDto,
  ): Promise<ConversationResponse> {
    return this.conversationsService.createConversation(
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark conversation as read' })
  markAsRead(
    @Req() req: { user: RequestUser },
    @Param('id') conversationId: string,
  ): Promise<ConversationResponse> {
    return this.conversationsService.markAsRead(
      conversationId,
      req.user.userId,
      req.user.role,
    );
  }
}
