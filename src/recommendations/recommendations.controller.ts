import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { RecommendCreatorsDto } from '../dtos/recommendCreatorsDto';
import { RecommendCampaignsDto } from '../dtos/recommedCampaing.dto';
import { JwtAuthGuard } from '../auth/guards';

@Controller('recommendations')
@UseGuards(JwtAuthGuard)
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  // POST /recommendations/creators
  @Post('creators')
  async recommendCreators(@Body() dto: RecommendCreatorsDto) {
    return this.recommendationsService.recommendCreators(dto);
  }

  // POST /recommendations/campaigns
  @Post('campaigns')
  async recommendCampaigns(@Body() dto: RecommendCampaignsDto) {
    return this.recommendationsService.recommendCampaigns(dto);
  }
}
