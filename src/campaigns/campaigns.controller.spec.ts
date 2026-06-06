/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { ApplicationsService } from '../applications/applications.service';
import {
  CampaignFilterDto,
  CreateCampaignDto,
  UpdateCampaignDto,
} from '../dtos/campaign.dto';

describe('CampaignsController', () => {
  let controller: CampaignsController;

  const mockCampaignsService = {
    createCampaign: jest.fn(),
    getCampaigns: jest.fn(),
    getAvailableCampaigns: jest.fn(),
    getMyCampaigns: jest.fn(),
    getCampaignById: jest.fn(),
    updateCampaign: jest.fn(),
    deleteCampaign: jest.fn(),
  };

  const mockApplicationsService = {
    getApplicantsForCampaign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CampaignsController],
      providers: [
        {
          provide: CampaignsService,
          useValue: mockCampaignsService,
        },
        {
          provide: ApplicationsService,
          useValue: mockApplicationsService,
        },
      ],
    }).compile();

    controller = module.get<CampaignsController>(CampaignsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createCampaign', () => {
    it('should call campaignsService.createCampaign with company userId and dto', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const dto = {
        title: 'Test Campaign',
        description: 'Campaign description',
        budget: 1000,
      } as unknown as CreateCampaignDto;

      const result = {
        id: 'campaign-id',
        title: 'Test Campaign',
        description: 'Campaign description',
        budget: 1000,
        companyId: 'company-id',
      };

      mockCampaignsService.createCampaign.mockResolvedValue(result);

      await expect(controller.createCampaign(req as any, dto)).resolves.toEqual(
        result,
      );

      expect(mockCampaignsService.createCampaign).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.createCampaign).toHaveBeenCalledWith(
        'company-id',
        dto,
      );
    });
  });

  describe('getCampaigns', () => {
    it('should call campaignsService.getCampaigns with filters', async () => {
      const filters = {
        category: 'technology',
        status: 'active',
      } as CampaignFilterDto;

      const result = [
        {
          id: 'campaign-id',
          title: 'Test Campaign',
        },
      ];

      mockCampaignsService.getCampaigns.mockResolvedValue(result);

      await expect(controller.getCampaigns(filters)).resolves.toEqual(result);

      expect(mockCampaignsService.getCampaigns).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.getCampaigns).toHaveBeenCalledWith(filters);
    });
  });

  describe('getAvailableCampaigns', () => {
    it('should call campaignsService.getAvailableCampaigns with filters', async () => {
      const filters = {
        category: 'fashion',
      } as CampaignFilterDto;

      const result = [
        {
          id: 'campaign-id',
          status: 'active',
        },
      ];

      mockCampaignsService.getAvailableCampaigns.mockResolvedValue(result);

      await expect(controller.getAvailableCampaigns(filters)).resolves.toEqual(
        result,
      );

      expect(mockCampaignsService.getAvailableCampaigns).toHaveBeenCalledTimes(
        1,
      );
      expect(mockCampaignsService.getAvailableCampaigns).toHaveBeenCalledWith(
        filters,
      );
    });
  });

  describe('getMyCampaigns', () => {
    it('should call campaignsService.getMyCampaigns with company userId', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const result = [
        {
          id: 'campaign-id',
          companyId: 'company-id',
        },
      ];

      mockCampaignsService.getMyCampaigns.mockResolvedValue(result);

      await expect(controller.getMyCampaigns(req as any)).resolves.toEqual(
        result,
      );

      expect(mockCampaignsService.getMyCampaigns).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.getMyCampaigns).toHaveBeenCalledWith(
        'company-id',
      );
    });
  });

  describe('getApplicants', () => {
    it('should call applicationsService.getApplicantsForCampaign with campaign id', async () => {
      const campaignId = 'campaign-id';

      const result = [
        {
          id: 'application-id',
          campaignId,
          creatorId: 'creator-id',
        },
      ];

      mockApplicationsService.getApplicantsForCampaign.mockResolvedValue(
        result,
      );

      await expect(controller.getApplicants(campaignId)).resolves.toEqual(
        result,
      );

      expect(
        mockApplicationsService.getApplicantsForCampaign,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockApplicationsService.getApplicantsForCampaign,
      ).toHaveBeenCalledWith(campaignId);
    });
  });

  describe('getCampaignById', () => {
    it('should call campaignsService.getCampaignById with id', async () => {
      const campaignId = 'campaign-id';

      const result = {
        id: campaignId,
        title: 'Test Campaign',
      };

      mockCampaignsService.getCampaignById.mockResolvedValue(result);

      await expect(controller.getCampaignById(campaignId)).resolves.toEqual(
        result,
      );

      expect(mockCampaignsService.getCampaignById).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.getCampaignById).toHaveBeenCalledWith(
        campaignId,
      );
    });
  });

  describe('updateCampaignStatus', () => {
    it('should call campaignsService.updateCampaign with id, company userId and dto', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const campaignId = 'campaign-id';

      const dto = {
        status: 'paused',
      } as unknown as UpdateCampaignDto;

      const result = {
        id: campaignId,
        status: 'paused',
      };

      mockCampaignsService.updateCampaign.mockResolvedValue(result);

      await expect(
        controller.updateCampaignStatus(req as any, campaignId, dto),
      ).resolves.toEqual(result);

      expect(mockCampaignsService.updateCampaign).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.updateCampaign).toHaveBeenCalledWith(
        campaignId,
        'company-id',
        dto,
      );
    });
  });

  describe('updateCampaign', () => {
    it('should call campaignsService.updateCampaign with id, company userId and dto', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const campaignId = 'campaign-id';

      const dto = {
        title: 'Updated Campaign',
        description: 'Updated description',
      } as UpdateCampaignDto;

      const result = {
        id: campaignId,
        ...dto,
      };

      mockCampaignsService.updateCampaign.mockResolvedValue(result);

      await expect(
        controller.updateCampaign(req as any, campaignId, dto),
      ).resolves.toEqual(result);

      expect(mockCampaignsService.updateCampaign).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.updateCampaign).toHaveBeenCalledWith(
        campaignId,
        'company-id',
        dto,
      );
    });
  });

  describe('deleteCampaign', () => {
    it('should call campaignsService.deleteCampaign with id and company userId', async () => {
      const req = {
        user: {
          userId: 'company-id',
        },
      };

      const campaignId = 'campaign-id';

      const result = {
        id: campaignId,
        status: 'closed',
      };

      mockCampaignsService.deleteCampaign.mockResolvedValue(result);

      await expect(
        controller.deleteCampaign(req as any, campaignId),
      ).resolves.toEqual(result);

      expect(mockCampaignsService.deleteCampaign).toHaveBeenCalledTimes(1);
      expect(mockCampaignsService.deleteCampaign).toHaveBeenCalledWith(
        campaignId,
        'company-id',
      );
    });
  });
});
