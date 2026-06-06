import { Module } from '@nestjs/common';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';
import { CreatorsModule } from '../creators/creators.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [CreatorsModule, CampaignsModule, CompaniesModule],
  controllers: [RecommendationsController],
  providers: [RecommendationsService],
})
export class RecommendationsModule {}
