import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { MessagesService } from './messages.service';
import { Company, Conversation, Creator, Message } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('MessagesService', () => {
  let service: MessagesService;

  const messageModel = {
    find: jest.fn(),
    create: jest.fn(),
  };

  const conversationModel = {
    findById: jest.fn(),
  };

  const creatorModel = {
    findOne: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        MessagesService,
        { provide: getModelToken(Message.name), useValue: messageModel },
        { provide: getModelToken(Conversation.name), useValue: conversationModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
      ],
    }).compile();

    service = moduleRef.get(MessagesService);
  });

  it('returns messages for a conversation when the creator belongs to it', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439061');
    const conversationId = new Types.ObjectId('507f1f77bcf86cd799439062');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: creatorId,
        userId: creatorId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    conversationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: conversationId,
        participants: [{ id: String(creatorId), name: 'Creator One', avatar: '', type: 'creator' }],
      }),
    });
    messageModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'message-1',
          conversationId,
          senderId: String(creatorId),
          senderName: 'Creator One',
          text: 'Hi',
          timestamp: '2026-01-01T00:00:00.000Z',
        },
      ]),
    );

    const result = await service.getMessagesByConversation(
      String(conversationId),
      String(creatorId),
      'creator',
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Hi');
  });

  it('throws when the user cannot access the conversation', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439063');
    const conversationId = new Types.ObjectId('507f1f77bcf86cd799439064');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: creatorId,
        userId: creatorId,
        name: 'Creator One',
      }),
    );
    conversationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: conversationId,
        participants: [],
      }),
    });

    await expect(
      service.getMessagesByConversation(String(conversationId), String(creatorId), 'creator'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('sends a message and updates the conversation counters', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439065');
    const conversationId = new Types.ObjectId('507f1f77bcf86cd799439066');

    companyModel.findOne.mockReturnValue(
      createQueryMock({
        _id: companyId,
        userId: companyId,
        name: 'Acme Co',
        logo: '',
      }),
    );

    const conversationDoc: any = {
      _id: conversationId,
      participants: [
        { id: String(companyId), name: 'Acme Co', avatar: '', type: 'company' },
        { id: 'creator-1', name: 'Creator One', avatar: '', type: 'creator' },
      ],
      unreadCount: 0,
      unreadByUser: {},
      save: jest.fn(),
    };
    conversationDoc.save.mockResolvedValue(conversationDoc);

    conversationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(conversationDoc),
    });
    messageModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: 'message-1',
        conversationId,
        senderId: String(companyId),
        senderName: 'Acme Co',
        senderAvatar: '',
        text: 'Hello there',
        timestamp: '2026-01-01T00:00:00.000Z',
        read: false,
      }),
    });

    const result = await service.sendMessage(String(companyId), 'company', {
      conversationId: String(conversationId),
      senderId: String(companyId),
      senderName: 'Acme Co',
      text: '  Hello there  ',
    });

    expect(messageModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Hello there',
      }),
    );
    expect(result.text).toBe('Hello there');
    expect(conversationDoc.unreadCount).toBe(1);
  });

  it('sends a system message into a conversation', async () => {
    const conversationId = new Types.ObjectId('507f1f77bcf86cd799439067');
    const conversationDoc: any = {
      _id: conversationId,
      participants: [{ id: 'creator-1', name: 'Creator One', avatar: '', type: 'creator' }],
      unreadCount: 0,
      unreadByUser: {},
      save: jest.fn(),
    };
    conversationDoc.save.mockResolvedValue(conversationDoc);

    conversationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(conversationDoc),
    });
    messageModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: 'message-2',
        conversationId,
        senderId: 'match-creator-system',
        senderName: 'MatchCreator',
        senderAvatar: 'avatar',
        text: 'System notice',
        timestamp: '2026-01-01T00:00:00.000Z',
        read: false,
      }),
    });

    const result = await service.sendSystemMessage(String(conversationId), 'System notice');

    expect(result.senderId).toBe('match-creator-system');
    expect(conversationDoc.unreadCount).toBe(1);
  });

  it('throws when a conversation does not exist', async () => {
    conversationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.sendSystemMessage('missing-conversation', 'System notice'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});