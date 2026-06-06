import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { NotificationsService } from './notifications.service';
import { Company, Creator, Notification } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('NotificationsService', () => {
  let service: NotificationsService;

  const notificationModel = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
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
        NotificationsService,
        { provide: getModelToken(Notification.name), useValue: notificationModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
      ],
    }).compile();

    service = moduleRef.get(NotificationsService);
  });

  it('creates a notification with internal defaults', async () => {
    notificationModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: 'notification-1',
        userId: 'profile-1',
        type: 'application',
        title: 'New application',
        message: 'A creator applied',
        read: false,
        timestamp: '2026-01-01T00:00:00.000Z',
      }),
    });

    const result = await service.createNotification({
      userId: 'profile-1',
      type: 'application',
      title: 'New application',
      message: 'A creator applied',
    });

    expect(notificationModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'profile-1',
        read: false,
      }),
    );
    expect(result.read).toBe(false);
  });

  it('returns notifications for the current creator', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439091');
    const profileId = new Types.ObjectId('507f1f77bcf86cd799439092');

    creatorModel.findOne.mockReturnValue(
      createQueryMock({ _id: profileId, userId, name: 'Creator One' }),
    );
    notificationModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'notification-1',
          userId: String(profileId),
          type: 'application',
          title: 'New application',
          message: 'A creator applied',
          read: false,
          timestamp: '2026-01-01T00:00:00.000Z',
        },
      ]),
    );

    const result = await service.getMyNotifications(String(userId), 'creator');

    expect(result).toHaveLength(1);
    expect(notificationModel.find).toHaveBeenCalledWith({ userId: String(profileId) });
  });

  it('marks a notification as read', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439093');
    const profileId = new Types.ObjectId('507f1f77bcf86cd799439094');
    const notificationDoc: any = {
      _id: 'notification-1',
      userId: String(profileId),
      type: 'application',
      title: 'New application',
      message: 'A creator applied',
      read: false,
      timestamp: '2026-01-01T00:00:00.000Z',
      save: jest.fn(),
    };
    notificationDoc.toObject = jest.fn().mockReturnValue(notificationDoc);
    notificationDoc.save.mockResolvedValue(notificationDoc);

    creatorModel.findOne.mockReturnValue(createQueryMock({ _id: profileId, userId, name: 'Creator One' }));
    notificationModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(notificationDoc) });

    const result = await service.markAsRead('notification-1', String(userId), 'creator');

    expect(result.read).toBe(true);
  });

  it('throws when trying to read a notification that belongs to another profile', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439095');
    const profileId = new Types.ObjectId('507f1f77bcf86cd799439096');
    const notificationDoc: any = {
      _id: 'notification-1',
      userId: 'different-profile',
      read: false,
      save: jest.fn(),
    };

    creatorModel.findOne.mockReturnValue(createQueryMock({ _id: profileId, userId, name: 'Creator One' }));
    notificationModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(notificationDoc) });

    await expect(
      service.markAsRead('notification-1', String(userId), 'creator'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('marks all notifications as read and clears them', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439097');
    const profileId = new Types.ObjectId('507f1f77bcf86cd799439098');

    companyModel.findOne.mockReturnValue(createQueryMock({ _id: profileId, userId, name: 'Acme Co' }));
    notificationModel.updateMany.mockResolvedValue({ modifiedCount: 2 });
    notificationModel.deleteMany.mockResolvedValue({ deletedCount: 3 });

    const markResult = await service.markAllAsRead(String(userId), 'company');
    const clearResult = await service.clearAllNotifications(String(userId), 'company');

    expect(markResult.updatedCount).toBe(2);
    expect(clearResult.deletedCount).toBe(3);
  });

  it('throws when the current profile does not exist', async () => {
    creatorModel.findOne.mockReturnValue(createQueryMock(null));

    await expect(service.getMyNotifications('507f1f77bcf86cd7994390a9', 'creator')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});