// companies.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { UpdateCompanyDto } from '../dtos/company.dto';
import { CreateReviewDto } from '../dtos/review.dto';
import {
  CompaniesService,
  CompanyCampaignResponse,
  CompanyResponse,
} from './companies.service';
import { ReviewResponse, ReviewsService } from '../reviews/reviews.service';
import { RequestUser } from '../common/request-user.interface';

@ApiTags('companies')
@Controller('companies')
export class CompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly reviewsService: ReviewsService, // NUEVO
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all companies' })
  async getCompanies(): Promise<CompanyResponse[]> {
    return this.companiesService.getCompanies();
  }

  @Get(':id/campaigns')
  @ApiOperation({ summary: 'Get campaigns by company' })
  async getCompanyCampaigns(
    @Param('id') id: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ): Promise<CompanyCampaignResponse[]> {
    return this.companiesService.getCompanyCampaigns(
      id,
      Number(page),
      Number(limit),
    );
  }

  @Get(':id/reviews')
  @ApiOperation({ summary: 'Get reviews for a company' })
  async getCompanyReviews(
    @Param('id') companyId: string,
  ): Promise<ReviewResponse[]> {
    return this.reviewsService.getReviewsForCompany(companyId);
  }

  @Post(':id/reviews')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create review for a company (creator only)' })
  async createCompanyReview(
    @Req() req: { user: RequestUser },
    @Param('id') companyId: string,
    @Body() dto: CreateReviewDto,
  ): Promise<ReviewResponse> {
    return this.reviewsService.createReviewForCompany(
      req.user.userId,
      req.user.role,
      companyId,
      dto,
    );
  }

  @Get(':id/public')
  @ApiOperation({ summary: 'Get public company profile' })
  async getPublic(@Param('id') id: string): Promise<CompanyResponse> {
    return this.companiesService.getById(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get company by ID' })
  async getById(@Param('id') id: string): Promise<CompanyResponse> {
    return this.companiesService.getById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update company profile' })
  async updateById(
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
  ): Promise<CompanyResponse> {
    return this.companiesService.updateById(id, dto);
  }
}
