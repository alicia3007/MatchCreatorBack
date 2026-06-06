/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsController } from './conversations.controller';
import { ConversationsService } from './conversations.service';
import { MessagesService } from '../messages/messages.service';
import {
  CreateConversationDto,
  GetOrCreateConversationDto,
} from '../dtos/conversation.dto';

describe('ConversationsController', () => {
  let controller: ConversationsController;

  const mockConversationsService = {
    getMyConversations: jest.fn(),
    getOrCreateConversation: jest.fn(),
    getConversationById: jest.fn(),
    createConversation: jest.fn(),
    markAsRead: jest.fn(),
  };

  const mockMessagesService = {
    getMessagesByConversation: jest.fn(),
  };

  const mockReq = {
    user: {
      userId: 'user-id',
      role: 'creator',
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConversationsController],
      providers: [
        {
          provide: ConversationsService,
          useValue: mockConversationsService,
        },
        {
          provide: MessagesService,
          useValue: mockMessagesService,
        },
      ],
    }).compile();

    controller = module.get<ConversationsController>(ConversationsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMyConversations', () => {
    it('should call conversationsService.getMyConversations with userId and role', async () => {
      const result = [
        {
          id: 'conversation-id',
          participants: ['user-id', 'other-user-id'],
        },
      ];

      mockConversationsService.getMyConversations.mockResolvedValue(result);

      await expect(
        controller.getMyConversations(mockReq as any),
      ).resolves.toEqual(result);

      expect(mockConversationsService.getMyConversations).toHaveBeenCalledTimes(
        1,
      );
      expect(mockConversationsService.getMyConversations).toHaveBeenCalledWith(
        'user-id',
        'creator',
      );
    });
  });

  describe('getOrCreateConversation', () => {
    it('should call conversationsService.getOrCreateConversation with userId, role and dto', async () => {
      const dto = {
        otherUserId: 'other-user-id',
      } as unknown as GetOrCreateConversationDto;

      const result = {
        id: 'conversation-id',
        participants: ['user-id', 'other-user-id'],
      };

      mockConversationsService.getOrCreateConversation.mockResolvedValue(
        result,
      );

      await expect(
        controller.getOrCreateConversation(mockReq as any, dto),
      ).resolves.toEqual(result);

      expect(
        mockConversationsService.getOrCreateConversation,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockConversationsService.getOrCreateConversation,
      ).toHaveBeenCalledWith('user-id', 'creator', dto);
    });
  });

  describe('getMessagesByConversation', () => {
    it('should call messagesService.getMessagesByConversation with conversationId, userId and role', async () => {
      const conversationId = 'conversation-id';

      const result = [
        {
          id: 'message-id',
          conversationId,
          content: 'Hello',
        },
      ];

      mockMessagesService.getMessagesByConversation.mockResolvedValue(result);

      await expect(
        controller.getMessagesByConversation(mockReq as any, conversationId),
      ).resolves.toEqual(result);

      expect(
        mockMessagesService.getMessagesByConversation,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockMessagesService.getMessagesByConversation,
      ).toHaveBeenCalledWith(conversationId, 'user-id', 'creator');
    });
  });

  describe('getConversationById', () => {
    it('should call conversationsService.getConversationById with conversationId, userId and role', async () => {
      const conversationId = 'conversation-id';

      const result = {
        id: conversationId,
        participants: ['user-id', 'other-user-id'],
      };

      mockConversationsService.getConversationById.mockResolvedValue(result);

      await expect(
        controller.getConversationById(mockReq as any, conversationId),
      ).resolves.toEqual(result);

      expect(
        mockConversationsService.getConversationById,
      ).toHaveBeenCalledTimes(1);
      expect(mockConversationsService.getConversationById).toHaveBeenCalledWith(
        conversationId,
        'user-id',
        'creator',
      );
    });
  });

  describe('createConversation', () => {
    it('should call conversationsService.createConversation with userId, role and dto', async () => {
      const dto = {
        participants: ['user-id', 'other-user-id'],
      } as unknown as CreateConversationDto;

      const result = {
        id: 'conversation-id',
        participants: ['user-id', 'other-user-id'],
      };

      mockConversationsService.createConversation.mockResolvedValue(result);

      await expect(
        controller.createConversation(mockReq as any, dto),
      ).resolves.toEqual(result);

      expect(mockConversationsService.createConversation).toHaveBeenCalledTimes(
        1,
      );
      expect(mockConversationsService.createConversation).toHaveBeenCalledWith(
        'user-id',
        'creator',
        dto,
      );
    });
  });

  describe('markAsRead', () => {
    it('should call conversationsService.markAsRead with conversationId, userId and role', async () => {
      const conversationId = 'conversation-id';

      const result = {
        id: conversationId,
        unreadCount: 0,
      };

      mockConversationsService.markAsRead.mockResolvedValue(result);

      await expect(
        controller.markAsRead(mockReq as any, conversationId),
      ).resolves.toEqual(result);

      expect(mockConversationsService.markAsRead).toHaveBeenCalledTimes(1);
      expect(mockConversationsService.markAsRead).toHaveBeenCalledWith(
        conversationId,
        'user-id',
        'creator',
      );
    });
  });
});
