/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { CampaignsService } from './campaigns.service';
import { Campaign, Company } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('CampaignsService', () => {
  let service: CampaignsService;

  const campaignModel = {
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const companyModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        CampaignsService,
        { provide: getModelToken(Campaign.name), useValue: campaignModel },
        { provide: getModelToken(Company.name), useValue: companyModel },
      ],
    }).compile();

    service = moduleRef.get(CampaignsService);
  });

  it('creates a campaign for the authenticated company', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439031');
    const campaignId = new Types.ObjectId('507f1f77bcf86cd799439032');

    companyModel.findOne.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co' }),
    );
    campaignModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
        description: 'Launch campaign',
        objective: 'Reach',
        budget: '$500',
        startDate: '2026-01-01',
        endDate: '2026-02-01',
        creatorType: ['creator'],
        socialPlatform: ['instagram'],
        requirements: ['video'],
        status: 'active',
      }),
    });

    const result = await service.createCampaign(String(companyId), {
      companyId: String(companyId),
      companyName: 'Acme Co',
      name: 'Launch',
      description: 'Launch campaign',
      objective: 'Reach',
      budget: '$500',
      startDate: '2026-01-01',
      endDate: '2026-02-01',
      creatorType: ['creator'],
      socialPlatform: ['instagram'],
      requirements: ['video'],
    });

    expect(campaignModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId,
        companyName: 'Acme Co',
        status: 'active',
      }),
    );
    expect(result.id).toBe(String(campaignId));
  });

  it('returns campaigns filtered by creator type and platform', async () => {
    campaignModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: '1',
          companyId: 'company-1',
          companyName: 'Acme Co',
          name: 'Launch',
        },
      ]),
    );

    const result = await service.getCampaigns({
      creatorType: ['creator'],
      socialPlatform: ['instagram'],
      status: 'active',
      page: 2,
      limit: 5,
    } as never);

    expect(campaignModel.find).toHaveBeenCalledWith({
      creatorType: { $in: ['creator'] },
      socialPlatform: { $in: ['instagram'] },
      status: 'active',
    });
    expect(result).toHaveLength(1);
  });

  it('returns only active campaigns in getAvailableCampaigns', async () => {
    campaignModel.find.mockReturnValue(createQueryMock([]));

    await service.getAvailableCampaigns({ page: 1, limit: 10 } as never);

    expect(campaignModel.find).toHaveBeenCalledWith({ status: 'active' });
  });

  it('throws when a campaign is not found by id', async () => {
    campaignModel.findById.mockReturnValue(createQueryMock(null));

    await expect(service.getCampaignById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws when updating a campaign owned by another company', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439033');
    companyModel.findOne.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co' }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: 'campaign-1',
        companyId: new Types.ObjectId('507f1f77bcf86cd799439034'),
        companyName: 'Other Co',
        name: 'Launch',
      }),
    );

    await expect(
      service.updateCampaign('campaign-1', String(companyId), {
        name: 'New name',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('closes a campaign owned by the company', async () => {
    const companyId = new Types.ObjectId('507f1f77bcf86cd799439035');
    const campaignId = 'campaign-2';

    companyModel.findOne.mockReturnValue(
      createQueryMock({ _id: companyId, userId: companyId, name: 'Acme Co' }),
    );
    campaignModel.findById.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
      }),
    );
    campaignModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: campaignId,
        companyId,
        companyName: 'Acme Co',
        name: 'Launch',
        status: 'closed',
      }),
    );

    const result = await service.deleteCampaign(campaignId, String(companyId));

    expect(result.status).toBe('closed');
  });
});
