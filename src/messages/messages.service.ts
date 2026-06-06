import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, Conversation, Creator, Message } from '../schemas';
import { CreateMessageDto } from '../dtos/message.dto';

type UserRole = 'creator' | 'company';

interface CreatorLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  publicName?: string;
  avatar?: string;
}

interface CompanyLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  logo?: string;
}

interface ConversationParticipantResponse {
  id: string;
  name: string;
  avatar: string;
  type: 'creator' | 'company' | 'system';
}

interface MessageLean {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  read?: boolean;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  read: boolean;
}

const SYSTEM_PARTICIPANT: ConversationParticipantResponse = {
  id: 'match-creator-system',
  name: 'MatchCreator',
  avatar: 'https://images.unsplash.com/photo-1633409361618-c73427e4e206?w=400',
  type: 'system',
};

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name)
    private messageModel: Model<Message>,
    @InjectModel(Conversation.name)
    private conversationModel: Model<Conversation>,
    @InjectModel(Creator.name)
    private creatorModel: Model<Creator>,
    @InjectModel(Company.name)
    private companyModel: Model<Company>,
  ) {}

  private formatMessage(message: MessageLean): MessageResponse {
    return {
      id: String(message._id),
      conversationId: String(message.conversationId),
      senderId: message.senderId,
      senderName: message.senderName,
      senderAvatar: message.senderAvatar ?? '',
      text: message.text,
      timestamp: message.timestamp,
      read: message.read ?? false,
    };
  }

  private async getCurrentParticipant(
    userId: string,
    role: UserRole,
  ): Promise<ConversationParticipantResponse> {
    if (role === 'creator') {
      const creator = await this.creatorModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .lean<CreatorLean>()
        .exec();

      if (!creator) {
        throw new NotFoundException('Creator profile not found');
      }

      return {
        id: String(creator._id),
        name: creator.publicName || creator.name,
        avatar: creator.avatar ?? '',
        type: 'creator',
      };
    }

    const company = await this.companyModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<CompanyLean>()
      .exec();

    if (!company) {
      throw new NotFoundException('Company profile not found');
    }

    return {
      id: String(company._id),
      name: company.name,
      avatar: company.logo ?? '',
      type: 'company',
    };
  }

  private ensureConversationAccess(
    participants: ConversationParticipantResponse[],
    participantId: string,
  ): void {
    const belongsToConversation = participants.some(
      (participant) => participant.id === participantId,
    );

    if (!belongsToConversation) {
      throw new ForbiddenException('You cannot access this conversation');
    }
  }

  private async updateConversationAfterMessage(
    conversation: import('mongoose').HydratedDocument<Conversation>,
    senderId: string,
    response: MessageResponse,
  ): Promise<void> {
    if (!conversation) return;

    const unreadByUser = { ...(conversation.unreadByUser ?? {}) };

    conversation.participants.forEach((participant) => {
      if (participant.id !== senderId) {
        unreadByUser[participant.id] = (unreadByUser[participant.id] ?? 0) + 1;
      }
    });

    conversation.lastMessage = response;
    conversation.unreadCount = (conversation.unreadCount ?? 0) + 1;
    conversation.unreadByUser = unreadByUser;

    await conversation.save();
  }

  async getMessagesByConversation(
    conversationId: string,
    userId: string,
    role: UserRole,
  ): Promise<MessageResponse[]> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    const conversation = await this.conversationModel
      .findById(conversationId)
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    this.ensureConversationAccess(
      conversation.participants,
      currentParticipant.id,
    );

    const messages = await this.messageModel
      .find({ conversationId: new Types.ObjectId(conversationId) })
      .sort({ timestamp: 1 })
      .lean<MessageLean[]>()
      .exec();

    return messages.map((message) => this.formatMessage(message));
  }

  async sendMessage(
    userId: string,
    role: UserRole,
    dto: CreateMessageDto,
  ): Promise<MessageResponse> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    const conversation = await this.conversationModel
      .findById(dto.conversationId)
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    this.ensureConversationAccess(
      conversation.participants,
      currentParticipant.id,
    );

    const message = await this.messageModel.create({
      conversationId: new Types.ObjectId(dto.conversationId),
      senderId: currentParticipant.id,
      senderName: currentParticipant.name,
      senderAvatar: currentParticipant.avatar,
      text: dto.text.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    });

    const messageObject = message.toObject() as MessageLean;
    const response = this.formatMessage(messageObject);

    await this.updateConversationAfterMessage(
      conversation,
      currentParticipant.id,
      response,
    );

    return response;
  }

  // NUEVO: POST /messages/system — mensaje automático del sistema
  async sendSystemMessage(
    conversationId: string,
    text: string,
  ): Promise<MessageResponse> {
    const conversation = await this.conversationModel
      .findById(conversationId)
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const message = await this.messageModel.create({
      conversationId: new Types.ObjectId(conversationId),
      senderId: SYSTEM_PARTICIPANT.id,
      senderName: SYSTEM_PARTICIPANT.name,
      senderAvatar: SYSTEM_PARTICIPANT.avatar,
      text: text.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    });

    const messageObject = message.toObject() as MessageLean;
    const response = this.formatMessage(messageObject);

    await this.updateConversationAfterMessage(
      conversation,
      SYSTEM_PARTICIPANT.id,
      response,
    );

    return response;
  }
}
