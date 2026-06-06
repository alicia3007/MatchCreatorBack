/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { ReviewsService } from '../reviews/reviews.service';
import { UpdateCompanyDto } from '../dtos/company.dto';
import { CreateReviewDto } from '../dtos/review.dto';

describe('CompaniesController', () => {
  let controller: CompaniesController;

  const mockCompaniesService = {
    getCompanies: jest.fn(),
    getCompanyCampaigns: jest.fn(),
    getById: jest.fn(),
    updateById: jest.fn(),
  };

  const mockReviewsService = {
    getReviewsForCompany: jest.fn(),
    createReviewForCompany: jest.fn(),
  };

  const mockReq = {
    user: {
      userId: 'creator-id',
      role: 'creator',
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompaniesController],
      providers: [
        {
          provide: CompaniesService,
          useValue: mockCompaniesService,
        },
        {
          provide: ReviewsService,
          useValue: mockReviewsService,
        },
      ],
    }).compile();

    controller = module.get<CompaniesController>(CompaniesController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getCompanies', () => {
    it('should call companiesService.getCompanies', async () => {
      const result = [
        {
          id: 'company-id',
          name: 'Test Company',
        },
      ];

      mockCompaniesService.getCompanies.mockResolvedValue(result);

      await expect(controller.getCompanies()).resolves.toEqual(result);

      expect(mockCompaniesService.getCompanies).toHaveBeenCalledTimes(1);
    });
  });

  describe('getCompanyCampaigns', () => {
    it('should call companiesService.getCompanyCampaigns with id, page and limit as numbers', async () => {
      const companyId = 'company-id';

      const result = [
        {
          id: 'campaign-id',
          companyId,
          title: 'Test Campaign',
        },
      ];

      mockCompaniesService.getCompanyCampaigns.mockResolvedValue(result);

      await expect(
        controller.getCompanyCampaigns(companyId, '2', '5'),
      ).resolves.toEqual(result);

      expect(mockCompaniesService.getCompanyCampaigns).toHaveBeenCalledTimes(1);
      expect(mockCompaniesService.getCompanyCampaigns).toHaveBeenCalledWith(
        companyId,
        2,
        5,
      );
    });

    it('should use default page and limit when they are not provided', async () => {
      const companyId = 'company-id';

      const result = [
        {
          id: 'campaign-id',
          companyId,
        },
      ];

      mockCompaniesService.getCompanyCampaigns.mockResolvedValue(result);

      await expect(controller.getCompanyCampaigns(companyId)).resolves.toEqual(
        result,
      );

      expect(mockCompaniesService.getCompanyCampaigns).toHaveBeenCalledTimes(1);
      expect(mockCompaniesService.getCompanyCampaigns).toHaveBeenCalledWith(
        companyId,
        1,
        10,
      );
    });
  });

  describe('getCompanyReviews', () => {
    it('should call reviewsService.getReviewsForCompany with companyId', async () => {
      const companyId = 'company-id';

      const result = [
        {
          id: 'review-id',
          companyId,
          rating: 5,
        },
      ];

      mockReviewsService.getReviewsForCompany.mockResolvedValue(result);

      await expect(controller.getCompanyReviews(companyId)).resolves.toEqual(
        result,
      );

      expect(mockReviewsService.getReviewsForCompany).toHaveBeenCalledTimes(1);
      expect(mockReviewsService.getReviewsForCompany).toHaveBeenCalledWith(
        companyId,
      );
    });
  });

  describe('createCompanyReview', () => {
    it('should call reviewsService.createReviewForCompany with userId, role, companyId and dto', async () => {
      const companyId = 'company-id';

      const dto = {
        rating: 5,
        comment: 'Great company',
      } as CreateReviewDto;

      const result = {
        id: 'review-id',
        companyId,
        rating: 5,
        comment: 'Great company',
      };

      mockReviewsService.createReviewForCompany.mockResolvedValue(result);

      await expect(
        controller.createCompanyReview(mockReq as any, companyId, dto),
      ).resolves.toEqual(result);

      expect(mockReviewsService.createReviewForCompany).toHaveBeenCalledTimes(
        1,
      );
      expect(mockReviewsService.createReviewForCompany).toHaveBeenCalledWith(
        'creator-id',
        'creator',
        companyId,
        dto,
      );
    });
  });

  describe('getPublic', () => {
    it('should call companiesService.getById with id', async () => {
      const companyId = 'company-id';

      const result = {
        id: companyId,
        name: 'Public Company',
      };

      mockCompaniesService.getById.mockResolvedValue(result);

      await expect(controller.getPublic(companyId)).resolves.toEqual(result);

      expect(mockCompaniesService.getById).toHaveBeenCalledTimes(1);
      expect(mockCompaniesService.getById).toHaveBeenCalledWith(companyId);
    });
  });

  describe('getById', () => {
    it('should call companiesService.getById with id', async () => {
      const companyId = 'company-id';

      const result = {
        id: companyId,
        name: 'Test Company',
      };

      mockCompaniesService.getById.mockResolvedValue(result);

      await expect(controller.getById(companyId)).resolves.toEqual(result);

      expect(mockCompaniesService.getById).toHaveBeenCalledTimes(1);
      expect(mockCompaniesService.getById).toHaveBeenCalledWith(companyId);
    });
  });

  describe('updateById', () => {
    it('should call companiesService.updateById with id and dto', async () => {
      const companyId = 'company-id';

      const dto = {
        name: 'Updated Company',
        description: 'Updated description',
      } as unknown as UpdateCompanyDto;

      const result = {
        id: companyId,
        name: 'Updated Company',
        description: 'Updated description',
      };

      mockCompaniesService.updateById.mockResolvedValue(result);

      await expect(controller.updateById(companyId, dto)).resolves.toEqual(
        result,
      );

      expect(mockCompaniesService.updateById).toHaveBeenCalledTimes(1);
      expect(mockCompaniesService.updateById).toHaveBeenCalledWith(
        companyId,
        dto,
      );
    });
  });
});
