import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Campaign, Company } from '../schemas';
import {
  CampaignFilterDto,
  CreateCampaignDto,
  UpdateCampaignDto,
} from '../dtos/campaign.dto';

interface CompanyLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
}

interface CampaignLean {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  companyName: string;
  name: string;
  description?: string;
  objective?: string;
  budget?: string;
  startDate?: string;
  endDate?: string;
  creatorType?: string[];
  socialPlatform?: string[];
  requirements?: string[];
  status?: 'active' | 'closed';
  mainImage?: string;
  bannerImage?: string;
}

export interface CampaignResponse {
  id: string;
  name: string;
  description: string;
  companyId: string;
  companyName: string;
  objective: string;
  budget: string;
  startDate: string;
  endDate: string;
  creatorType: string[];
  socialPlatform: string[];
  requirements: string[];
  status: 'active' | 'closed';
  applicants: [];
  mainImage?: string;
  bannerImage?: string;
}

@Injectable()
export class CampaignsService {
  constructor(
    @InjectModel(Campaign.name) private campaignModel: Model<Campaign>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
  ) {}

  private formatCampaign(campaign: CampaignLean): CampaignResponse {
    return {
      id: String(campaign._id),
      name: campaign.name,
      description: campaign.description ?? '',
      companyId: String(campaign.companyId),
      companyName: campaign.companyName,
      objective: campaign.objective ?? '',
      budget: campaign.budget ?? '',
      startDate: campaign.startDate ?? '',
      endDate: campaign.endDate ?? '',
      creatorType: campaign.creatorType ?? [],
      socialPlatform: campaign.socialPlatform ?? [],
      requirements: campaign.requirements ?? [],
      status: campaign.status ?? 'active',
      applicants: [],
      mainImage: campaign.mainImage,
      bannerImage: campaign.bannerImage,
    };
  }

  private async getCompanyByUserId(userId: string): Promise<CompanyLean> {
    const company = await this.companyModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<CompanyLean>()
      .exec();

    if (!company) {
      throw new NotFoundException('Company profile not found');
    }

    return company;
  }

  async createCampaign(
    userId: string,
    dto: CreateCampaignDto,
  ): Promise<CampaignResponse> {
    const company = await this.getCompanyByUserId(userId);

    const campaign = await this.campaignModel.create({
      ...dto,
      companyId: company._id,
      companyName: company.name,
      status: 'active',
    });

    const campaignObject = campaign.toObject() as CampaignLean;

    return this.formatCampaign(campaignObject);
  }

  async getCampaigns(filters: CampaignFilterDto): Promise<CampaignResponse[]> {
    const query: Record<string, unknown> = {};

    if (filters.creatorType?.length) {
      query.creatorType = { $in: filters.creatorType };
    }

    if (filters.socialPlatform?.length) {
      query.socialPlatform = { $in: filters.socialPlatform };
    }

    if (filters.status) {
      query.status = filters.status;
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    const campaigns = await this.campaignModel
      .find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<CampaignLean[]>()
      .exec();

    return campaigns.map((campaign) => this.formatCampaign(campaign));
  }

  // NUEVO: GET /campaigns/available
  async getAvailableCampaigns(
    filters: CampaignFilterDto,
  ): Promise<CampaignResponse[]> {
    const query: Record<string, unknown> = { status: 'active' };

    if (filters.creatorType?.length) {
      query.creatorType = { $in: filters.creatorType };
    }

    if (filters.socialPlatform?.length) {
      query.socialPlatform = { $in: filters.socialPlatform };
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    const campaigns = await this.campaignModel
      .find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<CampaignLean[]>()
      .exec();

    return campaigns.map((c) => this.formatCampaign(c));
  }

  async getCampaignById(id: string): Promise<CampaignResponse> {
    const campaign = await this.campaignModel
      .findById(id)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    return this.formatCampaign(campaign);
  }

  async getMyCampaigns(userId: string): Promise<CampaignResponse[]> {
    const company = await this.getCompanyByUserId(userId);

    const campaigns = await this.campaignModel
      .find({ companyId: company._id })
      .lean<CampaignLean[]>()
      .exec();

    return campaigns.map((campaign) => this.formatCampaign(campaign));
  }

  // NUEVO: GET /companies/:companyId/campaigns
  async getCampaignsByCompanyId(
    companyId: string,
  ): Promise<CampaignResponse[]> {
    const campaigns = await this.campaignModel
      .find({ companyId: new Types.ObjectId(companyId) })
      .lean<CampaignLean[]>()
      .exec();

    return campaigns.map((c) => this.formatCampaign(c));
  }

  async updateCampaign(
    id: string,
    userId: string,
    dto: UpdateCampaignDto,
  ): Promise<CampaignResponse> {
    const company = await this.getCompanyByUserId(userId);

    const campaign = await this.campaignModel
      .findById(id)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (String(campaign.companyId) !== String(company._id)) {
      throw new ForbiddenException('You can only update your own campaigns');
    }

    const safeDto = dto;

    const updated = await this.campaignModel
      .findByIdAndUpdate(id, safeDto, { returnDocument: 'after' })
      .lean<CampaignLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('Campaign not found');
    }

    return this.formatCampaign(updated);
  }

  async deleteCampaign(id: string, userId: string): Promise<CampaignResponse> {
    const company = await this.getCompanyByUserId(userId);

    const campaign = await this.campaignModel
      .findById(id)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (String(campaign.companyId) !== String(company._id)) {
      throw new ForbiddenException('You can only close your own campaigns');
    }

    const updated = await this.campaignModel
      .findByIdAndUpdate(id, { status: 'closed' }, { returnDocument: 'after' })
      .lean<CampaignLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('Campaign not found');
    }

    return this.formatCampaign(updated);
  }
}
