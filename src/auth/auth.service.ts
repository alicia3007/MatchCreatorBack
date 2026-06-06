// auth.service.ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Company, Creator, User, UserDocument, UserRole } from '../schemas';
import {
  AuthResponseDto,
  LoginDto,
  RegisterCreatorDto,
  RegisterCompanyDto,
} from '../dtos/auth.dto';

interface UserLike {
  _id: Types.ObjectId;
  email: string;
  name: string;
  role: UserRole;
}

interface UserObjectWithPassword extends UserLike {
  password: string;
  language?: string;
  isActive?: boolean;
}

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

interface CompanyLean {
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

interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profileId: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(Creator.name) private creatorModel: Model<Creator>,
    private jwtService: JwtService,
  ) {}

  private formatUser(user: UserLike, profileId: string): UserResponse {
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      profileId,
    };
  }

  private formatCreator(profile: CreatorLean): Record<string, unknown> {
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

  private formatCompany(profile: CompanyLean): Record<string, unknown> {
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

  private async getProfileByUser(
    user: UserLike,
  ): Promise<{ formatted: Record<string, unknown>; profileId: string }> {
    if (user.role === 'creator') {
      const creator = await this.creatorModel
        .findOne({ userId: user._id })
        .lean<CreatorLean>()
        .exec();

      if (!creator) throw new NotFoundException('Creator profile not found');

      return {
        formatted: this.formatCreator(creator),
        profileId: String(creator._id),
      };
    }

    if (user.role === 'company') {
      const company = await this.companyModel
        .findOne({ userId: user._id })
        .lean<CompanyLean>()
        .exec();

      if (!company) throw new NotFoundException('Company profile not found');

      return {
        formatted: this.formatCompany(company),
        profileId: String(company._id),
      };
    }

    throw new BadRequestException('Invalid user role');
  }

  async registerCreator(dto: RegisterCreatorDto): Promise<AuthResponseDto> {
    const { email, password, name, language } = dto;

    const existingUser = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .exec();

    if (existingUser) throw new ConflictException('Email already registered');

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await this.userModel.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: 'creator',
      language: language || 'es',
    });

    const creator = await this.creatorModel.create({
      userId: newUser._id,
      name,
      email: newUser.email,
      avatar: dto.avatar ?? '',
      publicName: dto.publicName ?? email.split('@')[0],
      bio: dto.bio ?? '',
      contentType: dto.contentType ?? [],
      socialMedia: dto.socialMedia ?? [],
      experience: dto.experience ?? '',
      portfolio: dto.portfolio ?? [],
      availability: dto.availability ?? 'Disponible',
      rating: 0,
      reviews: [],
      birthDate: dto.birthDate,
      age: dto.age,
      city: dto.city,
      education: dto.education,
      pricing: dto.pricing ?? [],
    });

    const profileId = String(creator._id);
    const profile = this.formatCreator(creator.toObject() as CreatorLean);

    const token = this.jwtService.sign({
      id: newUser._id,
      email: newUser.email,
      role: newUser.role,
    });

    return {
      access_token: token,
      user: this.formatUser(newUser, profileId),
      profile,
    };
  }

  async registerCompany(dto: RegisterCompanyDto): Promise<AuthResponseDto> {
    const { email, password, name, language } = dto;

    const existingUser = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .exec();

    if (existingUser) throw new ConflictException('Email already registered');

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await this.userModel.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: 'company',
      language: language || 'es',
    });

    const company = await this.companyModel.create({
      userId: newUser._id,
      name,
      email: newUser.email,
      logo: dto.logo ?? '',
      sector: dto.sector ?? '',
      description: dto.description ?? '',
      budget: dto.budget ?? '',
      objectives: dto.objectives ?? [],
      rating: 0,
      reviews: [],
    });

    const profileId = String(company._id);
    const profile = this.formatCompany(company.toObject() as CompanyLean);

    const token = this.jwtService.sign({
      id: newUser._id,
      email: newUser.email,
      role: newUser.role,
    });

    return {
      access_token: token,
      user: this.formatUser(newUser, profileId),
      profile,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    const user = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .exec();

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { formatted: profile, profileId } = await this.getProfileByUser(user);

    const token = this.jwtService.sign({
      id: user._id,
      email: user.email,
      role: user.role,
    });

    return {
      access_token: token,
      user: this.formatUser(user, profileId),
      profile,
    };
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<UserObjectWithPassword, 'password'> | null> {
    const user = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .exec();

    if (!user) return null;

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) return null;

    const userObject = user.toObject() as UserObjectWithPassword;
    const { password: _password, ...safeUser } = userObject;
    void _password;

    return safeUser;
  }

  async getUserById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async getMe(userId: string): Promise<AuthResponseDto> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException('User not found');

    const { formatted: profile, profileId } = await this.getProfileByUser(user);

    return {
      access_token: '',
      user: this.formatUser(user, profileId),
      profile,
    };
  }
}
