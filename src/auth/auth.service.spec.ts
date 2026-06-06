jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import { AuthService } from './auth.service';
import { Company, Creator, User } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('AuthService', () => {
  let service: AuthService;

  const userModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const creatorModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const jwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
        { provide: getModelToken(Creator.name), useValue: creatorModel },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it('registers a creator and returns a token', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439011');
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439012');

    userModel.findOne.mockReturnValue(createQueryMock(null));
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    userModel.create.mockResolvedValue({
      _id: userId,
      email: 'creator@example.com',
      name: 'Creator One',
      role: 'creator',
    });
    creatorModel.create.mockResolvedValue({
      _id: creatorId,
      userId,
      name: 'Creator One',
      email: 'creator@example.com',
      toObject: jest.fn().mockReturnValue({}),
    });
    jwtService.sign.mockReturnValue('token-value');

    const result = await service.registerCreator({
      email: 'Creator@Example.com',
      password: 'secret123',
      name: 'Creator One',
      publicName: 'creatorone',
    } as never);

    expect(result.access_token).toBe('token-value');
    expect(result.user.profileId).toBe(String(creatorId));
  });

  it('throws when registering a creator with an existing email', async () => {
    userModel.findOne.mockReturnValue(createQueryMock({ _id: 'existing' }));

    await expect(
      service.registerCreator({
        email: 'Creator@Example.com',
        password: 'secret123',
        name: 'Creator One',
        publicName: 'creatorone',
      } as never),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('logs in a creator and returns the formatted profile', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439013');
    const creatorId = new Types.ObjectId('507f1f77bcf86cd799439014');

    userModel.findOne.mockReturnValue(
      createQueryMock({
        _id: userId,
        email: 'creator@example.com',
        name: 'Creator One',
        role: 'creator',
        password: 'hashed-password',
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
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwtService.sign.mockReturnValue('token-value');

    const result = await service.login({
      email: 'Creator@Example.com',
      password: 'secret123',
    });

    expect(result.access_token).toBe('token-value');
    expect(result.user.profileId).toBe(String(creatorId));
  });

  it('rejects invalid login credentials', async () => {
    userModel.findOne.mockReturnValue(createQueryMock(null));

    await expect(
      service.login({ email: 'missing@example.com', password: 'secret123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns the user profile without password when validating a user', async () => {
    userModel.findOne.mockReturnValue(
      createQueryMock({
        _id: new Types.ObjectId('507f1f77bcf86cd799439015'),
        email: 'creator@example.com',
        name: 'Creator One',
        role: 'creator',
        password: 'hashed-password',
        toObject: jest.fn().mockReturnValue({
          _id: new Types.ObjectId('507f1f77bcf86cd799439015'),
          email: 'creator@example.com',
          name: 'Creator One',
          role: 'creator',
        }),
      }),
    );
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      service.validateUser('creator@example.com', 'secret123'),
    ).resolves.toEqual(
      expect.objectContaining({
        email: 'creator@example.com',
        name: 'Creator One',
        role: 'creator',
      }),
    );
  });

  it('returns null when validating with an invalid password', async () => {
    userModel.findOne.mockReturnValue(createQueryMock(null));
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(service.validateUser('missing@example.com', 'secret123')).resolves.toBeNull();
  });

  it('returns the current user profile via getMe', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439016');
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439017');

    userModel.findById.mockReturnValue(
      createQueryMock({
        _id: userId,
        email: 'company@example.com',
        name: 'Company One',
        role: 'company',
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

    const result = await service.getMe(String(userId));

    expect(result.user.profileId).toBe(String(companyId));
    expect(result.profile).toEqual(expect.objectContaining({ id: String(companyId) }));
  });

  it('throws when the user profile cannot be found', async () => {
    userModel.findById.mockReturnValue(createQueryMock(null));

    await expect(service.getMe('missing-id')).rejects.toBeInstanceOf(NotFoundException);
  });
});