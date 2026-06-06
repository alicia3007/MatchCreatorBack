// creators.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Creator } from '../schemas';
import { CreatorFilterDto, UpdateCreatorDto } from '../dtos/creator.dto';

interface ReviewLean {
  id: string;
  from: string;
  rating: number;
  comment: string;
  date: string;
}

interface SocialMediaLean {
  platform: string;
  followers: number;
  url: string;
}

interface PricingLean {
  platform: string;
  perPost: number;
  perStory: number;
  perLive: number;
}

interface CreatorLean {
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

@Injectable()
export class CreatorsService {
  constructor(
    @InjectModel(Creator.name) private creatorModel: Model<Creator>,
  ) {}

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

  async getCreators(filters: CreatorFilterDto): Promise<CreatorResponse[]> {
    const query: Record<string, unknown> = {};

    if (filters.q) {
      query.$or = [
        { name: { $regex: filters.q, $options: 'i' } },
        { publicName: { $regex: filters.q, $options: 'i' } },
      ];
    }

    if (filters.contentType?.length) {
      query.contentType = { $in: filters.contentType };
    }

    if (filters.platform?.length) {
      query['socialMedia.platform'] = { $in: filters.platform };
    }

    if (
      filters.minFollowers !== undefined ||
      filters.maxFollowers !== undefined
    ) {
      const followersFilter: Record<string, number> = {};
      if (filters.minFollowers !== undefined) {
        followersFilter.$gte = filters.minFollowers;
      }
      if (filters.maxFollowers !== undefined) {
        followersFilter.$lte = filters.maxFollowers;
      }
      query['socialMedia.followers'] = followersFilter;
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    const creators = await this.creatorModel
      .find(query)
      .sort({ rating: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<CreatorLean[]>()
      .exec();

    return creators.map((creator) => this.formatCreator(creator));
  }

  async getById(id: string): Promise<CreatorResponse> {
    const creator = await this.creatorModel
      .findById(id)
      .lean<CreatorLean>()
      .exec();

    if (!creator) {
      throw new NotFoundException('Creator not found');
    }

    return this.formatCreator(creator);
  }

  async updateById(
    id: string,
    dto: UpdateCreatorDto,
  ): Promise<CreatorResponse> {
    const updated = await this.creatorModel
      .findByIdAndUpdate(id, dto, { new: true })
      .lean<CreatorLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('Creator not found');
    }

    return this.formatCreator(updated);
  }

  async addReview(
    id: string,
    review: { from: string; rating: number; comment: string },
  ): Promise<CreatorResponse> {
    const creator = await this.creatorModel.findById(id).exec();

    if (!creator) {
      throw new NotFoundException('Creator not found');
    }

    const newReview = {
      id: new Types.ObjectId().toString(),
      from: review.from,
      rating: review.rating,
      comment: review.comment,
      date: new Date().toISOString().split('T')[0],
    };

    creator.reviews.push(newReview as never);

    // Recalcular rating promedio
    const total = creator.reviews.reduce(
      (sum, r: ReviewLean) => sum + r.rating,
      0,
    );
    creator.rating = total / creator.reviews.length;

    const saved = await creator.save();
    return this.formatCreator(saved.toObject() as CreatorLean);
  }
}
