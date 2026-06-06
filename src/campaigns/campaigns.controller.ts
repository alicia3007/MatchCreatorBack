import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompanyGuard, JwtAuthGuard } from '../auth/guards';
import { RequestUser } from '../common/request-user.interface';
import {
  CampaignFilterDto,
  CreateCampaignDto,
  UpdateCampaignDto,
} from '../dtos/campaign.dto';
import { CampaignResponse, CampaignsService } from './campaigns.service';
import {
  ApplicationResponse,
  ApplicationsService,
} from '../applications/applications.service';

@ApiTags('campaigns')
@Controller('campaigns')
export class CampaignsController {
  constructor(
    private readonly campaignsService: CampaignsService,
    private readonly applicationsService: ApplicationsService, // NUEVO
  ) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Create campaign (company only)' })
  async createCampaign(
    @Req() req: { user: RequestUser },
    @Body() dto: CreateCampaignDto,
  ): Promise<CampaignResponse> {
    return this.campaignsService.createCampaign(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all campaigns with optional filters' })
  async getCampaigns(
    @Query() filters: CampaignFilterDto,
  ): Promise<CampaignResponse[]> {
    return this.campaignsService.getCampaigns(filters);
  }

  // IMPORTANTE: rutas estáticas ANTES de rutas con parámetros (:id)
  @Get('available')
  @ApiOperation({ summary: 'List available (active) campaigns' })
  async getAvailableCampaigns(
    @Query() filters: CampaignFilterDto,
  ): Promise<CampaignResponse[]> {
    return this.campaignsService.getAvailableCampaigns(filters);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'List my campaigns (authenticated company)' })
  async getMyCampaigns(
    @Req() req: { user: RequestUser },
  ): Promise<CampaignResponse[]> {
    return this.campaignsService.getMyCampaigns(req.user.userId);
  }

  @Get(':id/applicants')
  @ApiOperation({ summary: 'Get applicants for campaign' })
  async getApplicants(@Param('id') id: string): Promise<ApplicationResponse[]> {
    return this.applicationsService.getApplicantsForCampaign(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign by id' })
  async getCampaignById(@Param('id') id: string): Promise<CampaignResponse> {
    return this.campaignsService.getCampaignById(id);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Change campaign status (owner company only)' })
  async updateCampaignStatus(
    @Req() req: { user: RequestUser },
    @Param('id') id: string,
    @Body() dto: UpdateCampaignDto,
  ): Promise<CampaignResponse> {
    return this.campaignsService.updateCampaign(id, req.user.userId, dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Update campaign (owner company only)' })
  async updateCampaign(
    @Req() req: { user: RequestUser },
    @Param('id') id: string,
    @Body() dto: UpdateCampaignDto,
  ): Promise<CampaignResponse> {
    return this.campaignsService.updateCampaign(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Close campaign (owner company only)' })
  async deleteCampaign(
    @Req() req: { user: RequestUser },
    @Param('id') id: string,
  ): Promise<CampaignResponse> {
    return this.campaignsService.deleteCampaign(id, req.user.userId);
  }
}
