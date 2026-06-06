import { Test } from '@nestjs/testing';
import { CampaignsService } from '../campaigns/campaigns.service';
import { CompaniesService } from '../companies/companies.service';
import { CreatorsService } from '../creators/creators.service';
import { RecommendationsService } from './recommendations.service';

describe('RecommendationsService', () => {
  let service: RecommendationsService;

  const creatorsService = {
    getCreators: jest.fn(),
    getById: jest.fn(),
  };

  const campaignsService = {
    getAvailableCampaigns: jest.fn(),
  };

  const companiesService = {
    getById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        RecommendationsService,
        { provide: CreatorsService, useValue: creatorsService },
        { provide: CampaignsService, useValue: campaignsService },
        { provide: CompaniesService, useValue: companiesService },
      ],
    }).compile();

    service = moduleRef.get(RecommendationsService);
  });

  it('orders creator recommendations by score and applies the limit', async () => {
    companiesService.getById.mockResolvedValue({
      id: 'company-1',
      name: 'Acme Co',
      email: 'acme@example.com',
      logo: '',
      sector: 'tecnología',
      description: 'Tech company',
      budget: '$5,000 - $8,000',
      objectives: [],
      rating: 0,
      reviews: [],
    });

    creatorsService.getCreators.mockResolvedValue([
      {
        id: 'creator-top',
        name: 'Creator Top',
        email: 'top@example.com',
        avatar: '',
        publicName: 'creator-top',
        bio: '',
        contentType: ['tech'],
        socialMedia: [{ platform: 'instagram', followers: 100000, url: 'https://example.com/top' }],
        experience: '3 years',
        portfolio: ['https://portfolio.example.com'],
        availability: 'Disponible',
        rating: 5,
        reviews: [],
        pricing: [],
      },
      {
        id: 'creator-low',
        name: 'Creator Low',
        email: 'low@example.com',
        avatar: '',
        publicName: 'creator-low',
        bio: '',
        contentType: ['food'],
        socialMedia: [{ platform: 'tiktok', followers: 1000, url: 'https://example.com/low' }],
        experience: '1 year',
        portfolio: [],
        availability: 'Ocupado',
        rating: 2,
        reviews: [],
        pricing: [],
      },
    ]);

    const result = await service.recommendCreators({
      companyId: 'company-1',
      limit: 2,
      platforms: ['instagram'],
      minFollowers: 0,
    } as never);

    expect(companiesService.getById).toHaveBeenCalledWith('company-1');
    expect(creatorsService.getCreators).toHaveBeenCalledWith({
      platform: ['instagram'],
      minFollowers: 0,
      limit: 200,
    });
    expect(result.recommendations).toHaveLength(2);
    expect(result.recommendations[0].creator.id).toBe('creator-top');
    expect(result.recommendations[1].creator.id).toBe('creator-low');
  });
});