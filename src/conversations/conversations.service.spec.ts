import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { ConversationsService } from './conversations.service';
import { Company, Conversation, Creator } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('ConversationsService', () => {
  let service: ConversationsService;

  const conversationModel = {
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const creatorModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ConversationsService,
        { provide: getModelToken(Conversation.name), useValue: conversationModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
      ],
    }).compile();

    service = moduleRef.get(ConversationsService);
  });

  it('returns conversations for the current creator', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd7994390b1');
    const profileId = new Types.ObjectId('507f1f77bcf86cd7994390b2');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: profileId,
        userId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    conversationModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'conversation-1',
          participants: [],
          unreadCount: 0,
          unreadByUser: {},
        },
      ]),
    );

    const result = await service.getMyConversations(String(userId), 'creator');

    expect(result).toHaveLength(1);
    expect(conversationModel.find).toHaveBeenCalledWith({
      'participants.id': String(profileId),
    });
  });

  it('throws when a conversation is not accessible', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd7994390b3');
    const profileId = new Types.ObjectId('507f1f77bcf86cd7994390b4');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: profileId,
        userId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    conversationModel.findById.mockReturnValue(
      createQueryMock({
        _id: 'conversation-1',
        participants: [],
      }),
    );

    await expect(
      service.getConversationById('conversation-1', String(userId), 'creator'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('creates a conversation when it does not already exist', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd7994390b5');
    const otherUserId = new Types.ObjectId('507f1f77bcf86cd7994390b6');
    const profileId = new Types.ObjectId('507f1f77bcf86cd7994390b7');
    const conversationId = new Types.ObjectId('507f1f77bcf86cd7994390b8');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: profileId,
        userId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    creatorModel.findById.mockReturnValue(
      createQueryMock({
        _id: otherUserId,
        name: 'Other Creator',
        publicName: 'Other Creator',
        avatar: '',
      }),
    );
    conversationModel.findOne.mockReturnValue(createQueryMock(null));
    conversationModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: conversationId,
        participants: [
          { id: String(profileId), name: 'Creator One', avatar: '', type: 'creator' },
          { id: String(otherUserId), name: 'Other Creator', avatar: '', type: 'creator' },
        ],
        unreadCount: 0,
        unreadByUser: {},
      }),
    });

    const result = await service.createConversation(String(userId), 'creator', {
      participants: [
        { id: String(profileId), name: 'Creator One', avatar: '', type: 'creator' },
        { id: String(otherUserId), name: 'Other Creator', avatar: '', type: 'creator' },
      ],
    });

    expect(result.id).toBe(String(conversationId));
  });

  it('throws when trying to create a conversation with oneself', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd7994390b9');
    const profileId = new Types.ObjectId('507f1f77bcf86cd7994390ba');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: profileId,
        userId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    creatorModel.findById.mockReturnValue(
      createQueryMock({
        _id: profileId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );

    await expect(
      service.getOrCreateConversation(String(userId), 'creator', {
        currentUserId: String(userId),
        currentUserType: 'creator',
        otherUserId: String(profileId),
        otherUserType: 'creator',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('marks a conversation as read for the current participant', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd7994390bb');
    const profileId = new Types.ObjectId('507f1f77bcf86cd7994390bc');
    const conversationDoc: any = {
      _id: 'conversation-1',
      participants: [{ id: String(profileId), name: 'Creator One', avatar: '', type: 'creator' }],
      unreadCount: 5,
      unreadByUser: { [String(profileId)]: 5 },
      save: jest.fn(),
    };
    conversationDoc.save.mockResolvedValue(conversationDoc);
    conversationDoc.toObject = jest.fn().mockReturnValue(conversationDoc);

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: profileId,
        userId,
        name: 'Creator One',
        publicName: 'Creator One',
        avatar: '',
      }),
    );
    conversationModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(conversationDoc) });

    const result = await service.markAsRead('conversation-1', String(userId), 'creator');

    expect(result.unreadCount).toBe(0);
  });

  it('creates or reuses a system conversation', async () => {
    const profileId = 'profile-1';
    conversationModel.findOne.mockReturnValue(createQueryMock(null));
    conversationModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: 'conversation-system',
        participants: [
          { id: profileId, name: 'Profile', avatar: '', type: 'creator' },
          { id: 'match-creator-system', name: 'MatchCreator', avatar: '', type: 'system' },
        ],
        campaignId: 'campaign-1',
        unreadCount: 0,
        unreadByUser: {},
      }),
    });

    const result = await service.getOrCreateSystemConversation(
      profileId,
      'Profile',
      '',
      'creator',
      'campaign-1',
    );

    expect(result.id).toBe('conversation-system');
  });
});