/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import {
  CreateApplicationDto,
  UpdateApplicationStatusDto,
} from '../dtos/application.dto';

describe('ApplicationsController', () => {
  let controller: ApplicationsController;

  const mockApplicationsService = {
    createApplication: jest.fn(),
    getApplicationsByCreator: jest.fn(),
    getApplicationsForCampaign: jest.fn(),
    getApplicationById: jest.fn(),
    updateApplicationStatus: jest.fn(),
    confirmApplication: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApplicationsController],
      providers: [
        {
          provide: ApplicationsService,
          useValue: mockApplicationsService,
        },
      ],
    }).compile();

    controller = module.get<ApplicationsController>(ApplicationsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createApplication', () => {
    it('should call applicationsService.createApplication with userId and dto', async () => {
      const req = {
        user: {
          userId: 'creator-id',
        },
      };

      const dto: CreateApplicationDto = {
        campaignId: 'campaign-id',
      } as CreateApplicationDto;

      const result = {
        id: 'application-id',
        campaignId: 'campaign-id',
        creatorId: 'creator-id',
        status: 'pending',
      };

      mockApplicationsService.createApplication.mockResolvedValue(result);

      await expect(
        controller.createApplication(req as any, dto),
      ).resolves.toEqual(result);

      expect(mockApplicationsService.createApplication).toHaveBeenCalledTimes(
        1,
      );
      expect(mockApplicationsService.createApplication).toHaveBeenCalledWith(
        'creator-id',
        dto,
      );
    });
  });

  describe('getMyApplications', () => {
    it('should call applicationsService.getApplicationsByCreator with userId', async () => {
      const req = {
        user: {
          userId: 'creator-id',
        },
      };

      const result = [
        {
          id: 'application-id',
          creatorId: 'creator-id',
          status: 'pending',
        },
      ];

      mockApplicationsService.getApplicationsByCreator.mockResolvedValue(
        result,
      );

      await expect(controller.getMyApplications(req as any)).resolves.toEqual(
        result,
      );

      expect(
        mockApplicationsService.getApplicationsByCreator,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockApplicationsService.getApplicationsByCreator,
      ).toHaveBeenCalledWith('creator-id');
    });
  });

  describe('getApplicationsForCampaign', () => {
    it('should call applicationsService.getApplicationsForCampaign with campaignId and company userId', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const campaignId = 'campaign-id';

      const result = [
        {
          id: 'application-id',
          campaignId,
          status: 'pending',
        },
      ];

      mockApplicationsService.getApplicationsForCampaign.mockResolvedValue(
        result,
      );

      await expect(
        controller.getApplicationsForCampaign(req as any, campaignId),
      ).resolves.toEqual(result);

      expect(
        mockApplicationsService.getApplicationsForCampaign,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockApplicationsService.getApplicationsForCampaign,
      ).toHaveBeenCalledWith(campaignId, 'company-id');
    });
  });

  describe('getApplicationById', () => {
    it('should call applicationsService.getApplicationById with id', async () => {
      const applicationId = 'application-id';

      const result = {
        id: applicationId,
        status: 'pending',
      };

      mockApplicationsService.getApplicationById.mockResolvedValue(result);

      await expect(
        controller.getApplicationById(applicationId),
      ).resolves.toEqual(result);

      expect(mockApplicationsService.getApplicationById).toHaveBeenCalledTimes(
        1,
      );
      expect(mockApplicationsService.getApplicationById).toHaveBeenCalledWith(
        applicationId,
      );
    });
  });

  describe('updateStatus', () => {
    it('should call applicationsService.updateApplicationStatus with id, company userId and dto', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const applicationId = 'application-id';

      const dto: UpdateApplicationStatusDto = {
        status: 'accepted',
      } as UpdateApplicationStatusDto;

      const result = {
        id: applicationId,
        status: 'accepted',
      };

      mockApplicationsService.updateApplicationStatus.mockResolvedValue(result);

      await expect(
        controller.updateStatus(req as any, applicationId, dto),
      ).resolves.toEqual(result);

      expect(
        mockApplicationsService.updateApplicationStatus,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockApplicationsService.updateApplicationStatus,
      ).toHaveBeenCalledWith(applicationId, 'company-id', dto);
    });
  });

  describe('confirmApplication', () => {
    it('should call applicationsService.confirmApplication with id and creator userId', async () => {
      const req = {
        user: {
          userId: 'creator-id',
        },
      };

      const applicationId = 'application-id';

      const result = {
        id: applicationId,
        status: 'confirmed',
      };

      mockApplicationsService.confirmApplication.mockResolvedValue(result);

      await expect(
        controller.confirmApplication(req as any, applicationId),
      ).resolves.toEqual(result);

      expect(mockApplicationsService.confirmApplication).toHaveBeenCalledTimes(
        1,
      );
      expect(mockApplicationsService.confirmApplication).toHaveBeenCalledWith(
        applicationId,
        'creator-id',
      );
    });
  });
});
