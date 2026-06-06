import { NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { CompaniesService } from './companies.service';
import { Campaign, Company } from '../schemas';
import { createQueryMock } from '../test/test-utils';

describe('CompaniesService', () => {
  let service: CompaniesService;

  const companyModel = {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const campaignModel = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        CompaniesService,
        { provide: getModelToken(Company.name), useValue: companyModel },
        { provide: getModelToken(Campaign.name), useValue: campaignModel },
      ],
    }).compile();

    service = moduleRef.get(CompaniesService);
  });

  it('returns all companies', async () => {
    companyModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'company-1',
          name: 'Acme Co',
          email: 'acme@example.com',
        },
      ]),
    );

    const result = await service.getCompanies();

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Acme Co');
  });

  it('throws when a company is not found by id', async () => {
    companyModel.findById.mockReturnValue(createQueryMock(null));

    await expect(service.getById('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates a company by id', async () => {
    companyModel.findByIdAndUpdate.mockReturnValue(
      createQueryMock({
        _id: 'company-1',
        name: 'Acme Co',
        email: 'acme@example.com',
      }),
    );

    const result = await service.updateById('company-1', { name: 'Acme Co' });

    expect(result.name).toBe('Acme Co');
  });

  it('returns campaigns for a company with pagination', async () => {
    campaignModel.find.mockReturnValue(
      createQueryMock([
        {
          _id: 'campaign-1',
          companyId: new Types.ObjectId('507f1f77bcf86cd799439041'),
          companyName: 'Acme Co',
          name: 'Launch',
        },
      ]),
    );

    const result = await service.getCompanyCampaigns(
      '507f1f77bcf86cd799439041',
      1,
      10,
    );

    expect(result).toHaveLength(1);
    expect(campaignModel.find).toHaveBeenCalledWith({
      companyId: new Types.ObjectId('507f1f77bcf86cd799439041'),
    });
  });

  it('adds a review and recalculates the rating', async () => {
    const companyDoc: any = {
      _id: 'company-1',
      reviews: [],
      rating: 0,
      save: jest.fn(),
    };
    companyDoc.save.mockResolvedValue(companyDoc);
    companyDoc.toObject = jest.fn().mockReturnValue(companyDoc);

    companyModel.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(companyDoc) });

    const result = await service.addReview('company-1', {
      from: 'Creator One',
      rating: 5,
      comment: 'Great company',
    });

    expect(result.reviews).toHaveLength(1);
    expect(result.rating).toBe(5);
  });
});