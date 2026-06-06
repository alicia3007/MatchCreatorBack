import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, Conversation, Creator } from '../schemas';
import {
  CreateConversationDto,
  GetOrCreateConversationDto,
} from '../dtos/conversation.dto';

type UserRole = 'creator' | 'company';
type ParticipantType = 'creator' | 'company' | 'system';

interface ConversationParticipantResponse {
  id: string;
  name: string;
  avatar: string;
  type: ParticipantType;
}

interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  read: boolean;
}

interface ConversationLean {
  _id: Types.ObjectId;
  participants: ConversationParticipantResponse[];
  campaignId?: string | null;
  lastMessage?: MessageResponse;
  unreadCount?: number;
  unreadByUser?: Record<string, number>;
}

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

export interface ConversationResponse {
  id: string;
  participants: ConversationParticipantResponse[];
  campaignId?: string | null;
  lastMessage?: MessageResponse;
  unreadCount: number;
  unreadByUser: Record<string, number>;
}

@Injectable()
export class ConversationsService {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<Conversation>,
    @InjectModel(Creator.name)
    private creatorModel: Model<Creator>,
    @InjectModel(Company.name)
    private companyModel: Model<Company>,
  ) {}

  private formatConversation(
    conversation: ConversationLean,
  ): ConversationResponse {
    return {
      id: String(conversation._id),
      participants: conversation.participants ?? [],
      campaignId: conversation.campaignId ?? null,
      lastMessage: conversation.lastMessage,
      unreadCount: conversation.unreadCount ?? 0,
      unreadByUser: conversation.unreadByUser ?? {},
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

  private async getOtherParticipantFromDto(
    otherUserId: string,
    otherUserType: 'creator' | 'company',
  ): Promise<ConversationParticipantResponse> {
    if (otherUserType === 'creator') {
      const creator = await this.creatorModel
        .findById(otherUserId)
        .lean<CreatorLean>()
        .exec();

      if (!creator) {
        throw new NotFoundException('Creator not found');
      }

      return {
        id: String(creator._id),
        name: creator.publicName || creator.name,
        avatar: creator.avatar ?? '',
        type: 'creator',
      };
    }

    const company = await this.companyModel
      .findById(otherUserId)
      .lean<CompanyLean>()
      .exec();

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return {
      id: String(company._id),
      name: company.name,
      avatar: company.logo ?? '',
      type: 'company',
    };
  }

  async getMyConversations(
    userId: string,
    role: UserRole,
  ): Promise<ConversationResponse[]> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    const conversations = await this.conversationModel
      .find({ 'participants.id': currentParticipant.id })
      .sort({ updatedAt: -1 })
      .lean<ConversationLean[]>()
      .exec();

    return conversations.map((conversation) =>
      this.formatConversation(conversation),
    );
  }

  async getConversationById(
    conversationId: string,
    userId: string,
    role: UserRole,
  ): Promise<ConversationResponse> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    const conversation = await this.conversationModel
      .findById(conversationId)
      .lean<ConversationLean>()
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const belongs = conversation.participants.some(
      (p) => p.id === currentParticipant.id,
    );

    if (!belongs) {
      throw new ForbiddenException('You cannot access this conversation');
    }

    return this.formatConversation(conversation);
  }

  // POST /conversations — crea conversación directamente con participants[]
  async createConversation(
    userId: string,
    role: UserRole,
    dto: CreateConversationDto,
  ): Promise<ConversationResponse> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    // Verificar que el usuario actual está en los participantes
    const isIncluded = dto.participants.some(
      (p) => p.id === currentParticipant.id,
    );

    if (!isIncluded) {
      throw new BadRequestException(
        'Current user must be included in participants',
      );
    }

    if (dto.participants.length < 2) {
      throw new BadRequestException(
        'A conversation must have at least 2 participants',
      );
    }

    // Buscar conversación existente con los mismos participantes
    const participantIds = dto.participants.map((p) => p.id);

    const existingConversation = await this.conversationModel
      .findOne({
        'participants.id': { $all: participantIds },
      })
      .lean<ConversationLean>()
      .exec();

    if (existingConversation) {
      return this.formatConversation(existingConversation);
    }

    const conversation = await this.conversationModel.create({
      participants: dto.participants,
      unreadCount: 0,
      unreadByUser: {},
    });

    const conversationObject = conversation.toObject() as ConversationLean;

    return this.formatConversation(conversationObject);
  }

  // POST /conversations/get-or-create — usa currentUserId/otherUserId
  async getOrCreateConversation(
    userId: string,
    role: UserRole,
    dto: GetOrCreateConversationDto,
  ): Promise<ConversationResponse> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);
    const otherParticipant = await this.getOtherParticipantFromDto(
      dto.otherUserId,
      dto.otherUserType,
    );

    if (currentParticipant.id === otherParticipant.id) {
      throw new BadRequestException(
        'You cannot create a conversation with yourself',
      );
    }

    const existingConversation = await this.conversationModel
      .findOne({
        'participants.id': {
          $all: [currentParticipant.id, otherParticipant.id],
        },
      })
      .lean<ConversationLean>()
      .exec();

    if (existingConversation) {
      return this.formatConversation(existingConversation);
    }

    const conversation = await this.conversationModel.create({
      participants: [currentParticipant, otherParticipant],
      unreadCount: 0,
      unreadByUser: {},
    });

    const conversationObject = conversation.toObject() as ConversationLean;

    return this.formatConversation(conversationObject);
  }

  async markAsRead(
    conversationId: string,
    userId: string,
    role: UserRole,
  ): Promise<ConversationResponse> {
    const currentParticipant = await this.getCurrentParticipant(userId, role);

    const conversation = await this.conversationModel
      .findById(conversationId)
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const belongsToConversation = conversation.participants.some(
      (participant) => participant.id === currentParticipant.id,
    );

    if (!belongsToConversation) {
      throw new ForbiddenException('You cannot access this conversation');
    }

    conversation.unreadByUser = {
      ...(conversation.unreadByUser ?? {}),
      [currentParticipant.id]: 0,
    };

    conversation.unreadCount = 0;

    const saved = await conversation.save();
    const conversationObject = saved.toObject() as ConversationLean;

    return this.formatConversation(conversationObject);
  }

  // Crea o recupera conversación entre un perfil (creator/company) y el sistema
  async getOrCreateSystemConversation(
    profileId: string,
    profileName: string,
    profileAvatar: string,
    profileType: 'creator' | 'company',
    campaignId?: string,
  ): Promise<ConversationResponse> {
    const existing = await this.conversationModel
      .findOne({
        'participants.id': {
          $all: [profileId, 'match-creator-system'],
        },
        ...(campaignId ? { campaignId } : {}),
      })
      .lean<ConversationLean>()
      .exec();

    if (existing) {
      return this.formatConversation(existing);
    }

    const conversation = await this.conversationModel.create({
      participants: [
        {
          id: profileId,
          name: profileName,
          avatar: profileAvatar,
          type: profileType,
        },
        {
          id: 'match-creator-system',
          name: 'MatchCreator',
          avatar:
            'https://images.unsplash.com/photo-1633409361618-c73427e4e206?w=400',
          type: 'system',
        },
      ],
      campaignId: campaignId ?? null,
      unreadCount: 0,
      unreadByUser: {},
    });

    return this.formatConversation(conversation.toObject() as ConversationLean);
  }
}
