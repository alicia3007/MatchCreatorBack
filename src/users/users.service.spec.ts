import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { UsersService } from './users.service';
import { Company, Creator, User } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('UsersService', () => {
  let service: UsersService;

  const userModel = {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
  };

  const creatorModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('returns the current creator profile in getMe', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439021');
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439022');

    userModel.findById.mockReturnValue(
      createQueryMock({
        _id: userId,
        email: 'creator@example.com',
        name: 'Creator One',
        role: 'creator',
      }),
    );
    creatorModel.findOne.mockReturnValue(
      createQueryMock({
        _id: creatorId,
        userId,
        name: 'Creator One',
        email: 'creator@example.com',
      }),
    );

    const result = await service.getMe(String(userId));

    expect(result.user).toEqual(
      expect.objectContaining({
        id: String(userId),
        email: 'creator@example.com',
      }),
    );
    expect(result.profile).toEqual(expect.objectContaining({ id: String(creatorId) }));
  });

  it('throws if the user does not exist in getMe', async () => {
    userModel.findById.mockReturnValue(createQueryMock(null));

    await expect(service.getMe('missing-id')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws when a user has an unsupported role', async () => {
    userModel.findById.mockReturnValue(
      createQueryMock({
        _id: new Types.ObjectId('507f1f77bcf86cd799439023'),
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
      }),
    );

    await expect(service.getMe('admin-id')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('updates settings and returns the updated profile', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439024');
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439025');

    userModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: userId,
        email: 'company@example.com',
        name: 'Company One',
        role: 'company',
        language: 'en',
      }),
    );
    companyModel.findOne.mockReturnValue(
      createQueryMock({
        _id: companyId,
        userId,
        name: 'Company One',
        email: 'company@example.com',
      }),
    );

    const result = await service.updateSettings(String(userId), { language: 'en' });

    expect(result.user).toEqual(
      expect.objectContaining({
        id: String(userId),
        email: 'company@example.com',
      }),
    );
    expect(result.profile).toEqual(expect.objectContaining({ id: String(companyId) }));
  });

  it('throws when updating settings for a missing user', async () => {
    userModel.findByIdAndUpdate.mockReturnValue(createQueryMock(null));

    await expect(service.updateSettings('missing-id', { language: 'en' })).rejects.toBeInstanceOf(NotFoundException);
  });
});