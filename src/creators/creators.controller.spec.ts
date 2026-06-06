/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { CreatorsController } from './creators.controller';
import { CreatorsService } from './creators.service';
import { ApplicationsService } from '../applications/applications.service';
import { ReviewsService } from '../reviews/reviews.service';
import { CreatorFilterDto, UpdateCreatorDto } from '../dtos/creator.dto';
import { CreateReviewDto } from '../dtos/review.dto';

describe('CreatorsController', () => {
  let controller: CreatorsController;

  const mockCreatorsService = {
    getCreators: jest.fn(),
    getById: jest.fn(),
    updateById: jest.fn(),
  };

  const mockApplicationsService = {
    getApplicationsByCreatorId: jest.fn(),
  };

  const mockReviewsService = {
    getReviewsForCreator: jest.fn(),
    createReviewForCreator: jest.fn(),
  };

  const mockReq = {
    user: {
      userId: 'user-id',
      role: 'company',
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CreatorsController],
      providers: [
        {
          provide: CreatorsService,
          useValue: mockCreatorsService,
        },
        {
          provide: ApplicationsService,
          useValue: mockApplicationsService,
        },
        {
          provide: ReviewsService,
          useValue: mockReviewsService,
        },
      ],
    }).compile();

    controller = module.get<CreatorsController>(CreatorsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('searchCreators', () => {
    it('should call creatorsService.getCreators with filters', async () => {
      const filters = {
        category: 'fashion',
        city: 'Bogota',
      } as unknown as CreatorFilterDto;

      const result = [
        {
          id: 'creator-id',
          name: 'Test Creator',
        },
      ];

      mockCreatorsService.getCreators.mockResolvedValue(result);

      await expect(controller.searchCreators(filters)).resolves.toEqual(result);

      expect(mockCreatorsService.getCreators).toHaveBeenCalledTimes(1);
      expect(mockCreatorsService.getCreators).toHaveBeenCalledWith(filters);
    });
  });

  describe('getCreators', () => {
    it('should call creatorsService.getCreators with filters', async () => {
      const filters = {
        category: 'technology',
      } as unknown as CreatorFilterDto;

      const result = [
        {
          id: 'creator-id',
          name: 'Test Creator',
        },
      ];

      mockCreatorsService.getCreators.mockResolvedValue(result);

      await expect(controller.getCreators(filters)).resolves.toEqual(result);

      expect(mockCreatorsService.getCreators).toHaveBeenCalledTimes(1);
      expect(mockCreatorsService.getCreators).toHaveBeenCalledWith(filters);
    });
  });

  describe('getApplicationsByCreator', () => {
    it('should call applicationsService.getApplicationsByCreatorId with creatorId', async () => {
      const creatorId = 'creator-id';

      const result = [
        {
          id: 'application-id',
          creatorId,
        },
      ];

      mockApplicationsService.getApplicationsByCreatorId.mockResolvedValue(
        result,
      );

      await expect(
        controller.getApplicationsByCreator(creatorId),
      ).resolves.toEqual(result);

      expect(
        mockApplicationsService.getApplicationsByCreatorId,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockApplicationsService.getApplicationsByCreatorId,
      ).toHaveBeenCalledWith(creatorId);
    });
  });

  describe('getCreatorReviews', () => {
    it('should call reviewsService.getReviewsForCreator with creatorId', async () => {
      const creatorId = 'creator-id';

      const result = [
        {
          id: 'review-id',
          creatorId,
          rating: 5,
        },
      ];

      mockReviewsService.getReviewsForCreator.mockResolvedValue(result);

      await expect(controller.getCreatorReviews(creatorId)).resolves.toEqual(
        result,
      );

      expect(mockReviewsService.getReviewsForCreator).toHaveBeenCalledTimes(1);
      expect(mockReviewsService.getReviewsForCreator).toHaveBeenCalledWith(
        creatorId,
      );
    });
  });

  describe('createCreatorReview', () => {
    it('should call reviewsService.createReviewForCreator with userId, role, creatorId and dto', async () => {
      const creatorId = 'creator-id';

      const dto = {
        rating: 5,
        comment: 'Great creator',
      } as CreateReviewDto;

      const result = {
        id: 'review-id',
        creatorId,
        rating: 5,
        comment: 'Great creator',
      };

      mockReviewsService.createReviewForCreator.mockResolvedValue(result);

      await expect(
        controller.createCreatorReview(mockReq as any, creatorId, dto),
      ).resolves.toEqual(result);

      expect(mockReviewsService.createReviewForCreator).toHaveBeenCalledTimes(
        1,
      );
      expect(mockReviewsService.createReviewForCreator).toHaveBeenCalledWith(
        'user-id',
        'company',
        creatorId,
        dto,
      );
    });
  });

  describe('getById', () => {
    it('should call creatorsService.getById with id', async () => {
      const creatorId = 'creator-id';

      const result = {
        id: creatorId,
        name: 'Test Creator',
      };

      mockCreatorsService.getById.mockResolvedValue(result);

      await expect(controller.getById(creatorId)).resolves.toEqual(result);

      expect(mockCreatorsService.getById).toHaveBeenCalledTimes(1);
      expect(mockCreatorsService.getById).toHaveBeenCalledWith(creatorId);
    });
  });

  describe('getPublic', () => {
    it('should call creatorsService.getById with id', async () => {
      const creatorId = 'creator-id';

      const result = {
        id: creatorId,
        name: 'Public Creator',
      };

      mockCreatorsService.getById.mockResolvedValue(result);

      await expect(controller.getPublic(creatorId)).resolves.toEqual(result);

      expect(mockCreatorsService.getById).toHaveBeenCalledTimes(1);
      expect(mockCreatorsService.getById).toHaveBeenCalledWith(creatorId);
    });
  });

  describe('updateById', () => {
    it('should call creatorsService.updateById with id and dto', async () => {
      const creatorId = 'creator-id';

      const dto = {
        bio: 'Updated bio',
        city: 'Bogota',
      } as unknown as UpdateCreatorDto;

      const result = {
        id: creatorId,
        bio: 'Updated bio',
        city: 'Bogota',
      };

      mockCreatorsService.updateById.mockResolvedValue(result);

      await expect(controller.updateById(creatorId, dto)).resolves.toEqual(
        result,
      );

      expect(mockCreatorsService.updateById).toHaveBeenCalledTimes(1);
      expect(mockCreatorsService.updateById).toHaveBeenCalledWith(
        creatorId,
        dto,
      );
    });
  });
});
