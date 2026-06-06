// creators.controller.ts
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
import { CreateReviewDto } from '../dtos/review.dto';
import { UpdateCreatorDto, CreatorFilterDto } from '../dtos/creator.dto';
import { CreatorResponse, CreatorsService } from './creators.service';
import {
  ApplicationResponse,
  ApplicationsService,
} from '../applications/applications.service';
import { ReviewResponse, ReviewsService } from '../reviews/reviews.service';
import { RequestUser } from '../common/request-user.interface';

@ApiTags('creators')
@Controller('creators')
export class CreatorsController {
  constructor(
    private readonly creatorsService: CreatorsService,
    private readonly applicationsService: ApplicationsService,
    private readonly reviewsService: ReviewsService, // NUEVO
  ) {}

  // ⚠️ /search DEBE ir antes que /:id
  @Get('search')
  @ApiOperation({ summary: 'Search creators with filters' })
  async searchCreators(
    @Query() filters: CreatorFilterDto,
  ): Promise<CreatorResponse[]> {
    return this.creatorsService.getCreators(filters);
  }

  @Get()
  @ApiOperation({ summary: 'List all creators' })
  async getCreators(
    @Query() filters: CreatorFilterDto,
  ): Promise<CreatorResponse[]> {
    return this.creatorsService.getCreators(filters);
  }

  @Get(':creatorId/applications')
  @ApiOperation({ summary: 'Get applications by creator id' })
  async getApplicationsByCreator(
    @Param('creatorId') creatorId: string,
  ): Promise<ApplicationResponse[]> {
    return this.applicationsService.getApplicationsByCreatorId(creatorId);
  }

  @Get(':id/reviews')
  @ApiOperation({ summary: 'Get reviews for a creator' })
  async getCreatorReviews(
    @Param('id') creatorId: string,
  ): Promise<ReviewResponse[]> {
    return this.reviewsService.getReviewsForCreator(creatorId);
  }

  @Post(':id/reviews')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create review for a creator' })
  async createCreatorReview(
    @Req() req: { user: RequestUser },
    @Param('id') creatorId: string,
    @Body() dto: CreateReviewDto,
  ): Promise<ReviewResponse> {
    return this.reviewsService.createReviewForCreator(
      req.user.userId,
      req.user.role,
      creatorId,
      dto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get creator by ID' })
  async getById(@Param('id') id: string): Promise<CreatorResponse> {
    return this.creatorsService.getById(id);
  }

  @Get(':id/public')
  @ApiOperation({ summary: 'Get public creator profile' })
  async getPublic(@Param('id') id: string): Promise<CreatorResponse> {
    return this.creatorsService.getById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update creator profile' })
  async updateById(
    @Param('id') id: string,
    @Body() dto: UpdateCreatorDto,
  ): Promise<CreatorResponse> {
    return this.creatorsService.updateById(id, dto);
  }
}
