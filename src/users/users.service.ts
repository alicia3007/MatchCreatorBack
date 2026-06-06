import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, Creator, User, UserDocument } from '../schemas';
import { UpdateUserSettingsDto } from '../dtos/user.dto';

type UserRole = 'creator' | 'company';

export interface UserLean {
  _id: Types.ObjectId;
  email: string;
  name: string;
  role: UserRole;
  language?: string;
  isActive?: boolean;
}

export interface ReviewLean {
  id: string;
  from: string;
  rating: number;
  comment: string;
  date: string;
}

export interface SocialMediaLean {
  platform: string;
  followers: number;
  url: string;
}

export interface PricingLean {
  platform: string;
  perPost: number;
  perStory: number;
  perLive: number;
}

export interface CreatorLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  email: string;
  avatar?: string;
  publicName?: string;
  bio?: string;
  contentType?: string[];
  socialMedia?: SocialMediaLean[];
  experience?: string;
  portfolio?: string[];
  availability?: string;
  rating?: number;
  reviews?: ReviewLean[];
  birthDate?: string;
  age?: number;
  city?: string;
  education?: string;
  pricing?: PricingLean[];
}

export interface CompanyLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  email: string;
  logo?: string;
  sector?: string;
  description?: string;
  budget?: string;
  objectives?: string[];
  rating?: number;
  reviews?: ReviewLean[];
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface CreatorResponse {
  id: string;
  name: string;
  email: string;
  avatar: string;
  publicName: string;
  bio: string;
  contentType: string[];
  socialMedia: SocialMediaLean[];
  experience: string;
  portfolio: string[];
  availability: string;
  rating: number;
  reviews: ReviewLean[];
  birthDate?: string;
  age?: number;
  city?: string;
  education?: string;
  pricing: PricingLean[];
}

export interface CompanyResponse {
  id: string;
  name: string;
  email: string;
  logo: string;
  sector: string;
  description: string;
  budget: string;
  objectives: string[];
  rating: number;
  reviews: ReviewLean[];
}

type ProfileResponse = CreatorResponse | CompanyResponse;

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(Creator.name) private creatorModel: Model<Creator>,
  ) {}

  private formatUser(user: UserLean): UserResponse {
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  private formatCreator(profile: CreatorLean): CreatorResponse {
    return {
      id: String(profile._id),
      name: profile.name,
      email: profile.email,
      avatar: profile.avatar ?? '',
      publicName: profile.publicName ?? '',
      bio: profile.bio ?? '',
      contentType: profile.contentType ?? [],
      socialMedia: profile.socialMedia ?? [],
      experience: profile.experience ?? '',
      portfolio: profile.portfolio ?? [],
      availability: profile.availability ?? '',
      rating: profile.rating ?? 0,
      reviews: profile.reviews ?? [],
      birthDate: profile.birthDate,
      age: profile.age,
      city: profile.city,
      education: profile.education,
      pricing: profile.pricing ?? [],
    };
  }

  private formatCompany(profile: CompanyLean): CompanyResponse {
    return {
      id: String(profile._id),
      name: profile.name,
      email: profile.email,
      logo: profile.logo ?? '',
      sector: profile.sector ?? '',
      description: profile.description ?? '',
      budget: profile.budget ?? '',
      objectives: profile.objectives ?? [],
      rating: profile.rating ?? 0,
      reviews: profile.reviews ?? [],
    };
  }

  private async getProfileByUser(user: UserLean): Promise<ProfileResponse> {
    if (user.role === 'creator') {
      const creator = await this.creatorModel
        .findOne({ userId: user._id })
        .lean<CreatorLean>()
        .exec();

      if (!creator) {
        throw new NotFoundException('Creator profile not found');
      }

      return this.formatCreator(creator);
    }

    if (user.role === 'company') {
      const company = await this.companyModel
        .findOne({ userId: user._id })
        .lean<CompanyLean>()
        .exec();

      if (!company) {
        throw new NotFoundException('Company profile not found');
      }

      return this.formatCompany(company);
    }

    throw new BadRequestException('Invalid user role');
  }

  async getMe(userId: string): Promise<{
    user: UserResponse;
    profile: ProfileResponse;
  }> {
    const user = await this.userModel.findById(userId).lean<UserLean>().exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile = await this.getProfileByUser(user);

    return {
      user: this.formatUser(user),
      profile,
    };
  }

  async updateSettings(
    userId: string,
    dto: UpdateUserSettingsDto,
  ): Promise<{
    user: UserResponse;
    profile: ProfileResponse;
  }> {
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { language: dto.language }, { new: true })
      .lean<UserLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('User not found');
    }

    const profile = await this.getProfileByUser(updated);

    return {
      user: this.formatUser(updated),
      profile,
    };
  }
}
