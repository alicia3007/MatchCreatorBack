import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { CreatorsService } from './creators.service';
import { Creator } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('CreatorsService', () => {
  let service: CreatorsService;

  const creatorModel = {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        CreatorsService,
        { provide: getModelToken(Creator.name), useValue: creatorModel },
      ],
    }).compile();

    service = moduleRef.get(CreatorsService);
  });

  it('returns creators filtered by text and platform', async () => {
    creatorModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'creator-1',
          name: 'Creator One',
          email: 'creator@example.com',
        },
      ]),
    );

    const result = await service.getCreators({
      q: 'creator',
      contentType: ['tech'],
      platform: ['instagram'],
      minFollowers: 10,
      maxFollowers: 100,
      page: 1,
      limit: 10,
    } as never);

    expect(result).toHaveLength(1);
    expect(creatorModel.find).toHaveBeenCalledWith({
      $or: [
        { name: { $regex: 'creator', $options: 'i' } },
        { publicName: { $regex: 'creator', $options: 'i' } },
      ],
      contentType: { $in: ['tech'] },
      'socialMedia.platform': { $in: ['instagram'] },
      'socialMedia.followers': { $gte: 10, $lte: 100 },
    });
  });

  it('throws when a creator is not found by id', async () => {
    creatorModel.findById.mockReturnValue(createQueryMock(null));

    await expect(service.getById('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates a creator profile', async () => {
    creatorModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: 'creator-1',
        name: 'Creator One',
        email: 'creator@example.com',
      }),
    );

    const result = await service.updateById('creator-1', { bio: 'Updated bio' });

    expect(result.name).toBe('Creator One');
  });

  it('adds a review and recalculates creator rating', async () => {
    const creatorDoc: any = {
      _id: new Types.ObjectId('507f1f77bcf86cd799439051'),
      reviews: [],
      rating: 0,
      save: jest.fn(),
    };
    creatorDoc.save.mockResolvedValue(creatorDoc);
    creatorDoc.toObject = jest.fn().mockReturnValue(creatorDoc);

    creatorModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(creatorDoc) });

    const result = await service.addReview('creator-1', {
      from: 'Company One',
      rating: 4,
      comment: 'Great work',
    });

    expect(result.reviews).toHaveLength(1);
    expect(result.rating).toBe(4);
  });
});