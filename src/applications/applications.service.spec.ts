import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { ApplicationsService } from './applications.service';
import { Application, Campaign, Company, Creator } from '../schemas';
import { ConversationsService } from '../conversations/conversations.service';
import { MessagesService } from '../messages/messages.service';
import { NotificationsService } from '../notifications/notifications.service';
import { createQueryMock } from '../test/test-utils';

describe('ApplicationsService', () => {
  let service: ApplicationsService;

  const applicationModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    find: jest.fn(),
  };

  const campaignModel = {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const creatorModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
  };

  const notificationsService = {
    createNotification: jest.fn(),
  };

  const conversationsService = {
    getOrCreateSystemConversation: jest.fn(),
  };

  const messagesService = {
    sendSystemMessage: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: getModelToken(Application.name), useValue: applicationModel },
        { provide: getModelToken(Campaign.name), useValue: campaignModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: ConversationsService, useValue: conversationsService },
        { provide: MessagesService, useValue: messagesService },
      ],
    }).compile();

    service = moduleRef.get(ApplicationsService);
  });

  it('creates an application and sends notifications', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439071');
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439072');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd799439073');
    const applicationId = new Types.ObjectId('507f1f77bcf86cd799439074');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: creatorId,
        userId: creatorId,
        name: 'Creator One',
        avatar: '',
      }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
        applicants: [],
      }),
    );
    applicationModel.findOne.mockReturnValue(createQueryMock(null));
    applicationModel.create.mockResolvedValue({
      _id: applicationId,
      campaignId,
      creatorId,
      creatorName: 'Creator One',
      status: 'sent',
      appliedDate: '2026-01-01',
      toObject: jest.fn().mockReturnValue({
        _id: applicationId,
        campaignId,
        creatorId,
        creatorName: 'Creator One',
        status: 'sent',
        appliedDate: '2026-01-01',
      }),
    });
    companyModel.findById.mockReturnValue(
      createQueryMock({
        _id: companyId,
        name: 'Acme Co',
        logo: '',
      }),
    );
    conversationsService.getOrCreateSystemConversation.mockResolvedValue({ id: 'conv-1' });
    messagesService.sendSystemMessage.mockResolvedValue({});
    notificationsService.createNotification.mockResolvedValue({});

    const result = await service.createApplication(String(creatorId), {
      campaignId: String(campaignId),
      creatorId: String(creatorId),
      creatorName: 'Creator One',
    });

    expect(result.status).toBe('sent');
    expect(notificationsService.createNotification).toHaveBeenCalled();
  });

  it('throws when applying twice to the same campaign', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439075');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd799439076');

    creatorModel.findOne.mockReturnValue(createQueryMock({ _id: creatorId, userId: creatorId, name: 'Creator One' }));
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId: creatorId,
        companyName: 'Acme Co',
        name: 'Launch',
        applicants: [],
      }),
    );
    applicationModel.findOne.mockReturnValue(createQueryMock({ _id: 'existing' }));

    await expect(
      service.createApplication(String(creatorId), {
        campaignId: String(campaignId),
        creatorId: String(creatorId),
        creatorName: 'Creator One',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('accepts an application and notifies both sides', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439077');
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439078');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd799439079');
    const applicationId = new Types.ObjectId('507f1f77bcf86cd79943907a');

    companyModel.findOne.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co', logo: '' }),
    );
    applicationModel.findById.mockReturnValue(
      createQueryMock({
        _id: applicationId,
        campaignId,
        creatorId,
        creatorName: 'Creator One',
        status: 'sent',
        appliedDate: '2026-01-01',
      }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
      }),
    );
    applicationModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: applicationId,
        campaignId,
        creatorId,
        creatorName: 'Creator One',
        status: 'accepted',
        appliedDate: '2026-01-01',
      }),
    );
    creatorModel.findById.mockReturnValue(
      createQueryMock({ _id: creatorId, userId: creatorId, name: 'Creator One', avatar: '' }),
    );
    conversationsService.getOrCreateSystemConversation.mockResolvedValue({ id: 'conv-1' });
    messagesService.sendSystemMessage.mockResolvedValue({});
    notificationsService.createNotification.mockResolvedValue({});

    const result = await service.updateApplicationStatus(String(applicationId), String(companyId), {
      status: 'accepted',
    } as never);

    expect(result.status).toBe('accepted');
    expect(notificationsService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'accepted' }),
    );
  });

  it('throws when a company tries to update another company application', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd79943907b');
    const otherCompanyId = new Types.ObjectId('507f1f77bcf86cd79943907c');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd79943907d');
    const applicationId = new Types.ObjectId('507f1f77bcf86cd79943907e');

    companyModel.findOne.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co' }),
    );
    applicationModel.findById.mockReturnValue(
      createQueryMock({
        _id: applicationId,
        campaignId,
        creatorId: otherCompanyId,
        creatorName: 'Creator One',
        status: 'sent',
        appliedDate: '2026-01-01',
      }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId: otherCompanyId,
        companyName: 'Other Co',
        name: 'Launch',
      }),
    );

    await expect(
      service.updateApplicationStatus(String(applicationId), String(companyId), { status: 'rejected' } as never),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('confirms an accepted application for the creator', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd79943907f');
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439080');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd799439081');
    const applicationId = new Types.ObjectId('507f1f77bcf86cd799439082');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({ _id: creatorId, userId: creatorId, name: 'Creator One', avatar: '' }),
    );
    applicationModel.findById.mockReturnValue(
      createQueryMock({
        _id: applicationId,
        campaignId,
        creatorId,
        creatorName: 'Creator One',
        status: 'accepted',
        appliedDate: '2026-01-01',
      }),
    );
    applicationModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: applicationId,
        campaignId,
        creatorId,
        creatorName: 'Creator One',
        status: 'confirmed',
        appliedDate: '2026-01-01',
      }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
      }),
    );
    companyModel.findById.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co', logo: '' }),
    );
    conversationsService.getOrCreateSystemConversation.mockResolvedValue({ id: 'conv-1' });
    messagesService.sendSystemMessage.mockResolvedValue({});

    const result = await service.confirmApplication(String(applicationId), String(creatorId));

    expect(result.status).toBe('confirmed');
    expect(messagesService.sendSystemMessage).toHaveBeenCalled();
  });

  it('returns applications created by a creator', async () => {
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439083');
    creatorModel.findOne.mockReturnValue(
      createQueryMock({ _id: creatorId, userId: creatorId, name: 'Creator One' }),
    );
    applicationModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'app-1',
          campaignId: 'campaign-1',
          creatorId,
          creatorName: 'Creator One',
          status: 'sent',
          appliedDate: '2026-01-01',
        },
      ]),
    );

    const result = await service.getApplicationsByCreator(String(creatorId));

    expect(result).toHaveLength(1);
  });
});