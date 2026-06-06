import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompanyGuard, CreatorGuard, JwtAuthGuard } from '../auth/guards';
import { RequestUser } from '../common/request-user.interface';
import {
  CreateApplicationDto,
  UpdateApplicationStatusDto,
} from '../dtos/application.dto';
import {
  ApplicationResponse,
  ApplicationsService,
} from './applications.service';

@ApiTags('applications')
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiOperation({ summary: 'Apply to campaign (creator only)' })
  async createApplication(
    @Req() req: { user: RequestUser },
    @Body() dto: CreateApplicationDto,
  ): Promise<ApplicationResponse> {
    return this.applicationsService.createApplication(req.user.userId, dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiOperation({ summary: 'Get my applications (authenticated creator)' })
  async getMyApplications(
    @Req() req: { user: RequestUser },
  ): Promise<ApplicationResponse[]> {
    return this.applicationsService.getApplicationsByCreator(req.user.userId);
  }

  @Get('campaign/:campaignId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Get applications for campaign (company only)' })
  async getApplicationsForCampaign(
    @Req() req: { user: RequestUser },
    @Param('campaignId') campaignId: string,
  ): Promise<ApplicationResponse[]> {
    return this.applicationsService.getApplicationsForCampaign(
      campaignId,
      req.user.userId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get application by id' })
  async getApplicationById(
    @Param('id') id: string,
  ): Promise<ApplicationResponse> {
    return this.applicationsService.getApplicationById(id);
  }

  // Empresa: accepted / rejected / reviewing
  @Patch(':id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Update application status (company only)' })
  async updateStatus(
    @Req() req: { user: RequestUser },
    @Param('id') id: string,
    @Body() dto: UpdateApplicationStatusDto,
  ): Promise<ApplicationResponse> {
    return this.applicationsService.updateApplicationStatus(
      id,
      req.user.userId,
      dto,
    );
  }

  // Creator: solo confirmed
  @Patch(':id/confirm')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, CreatorGuard)
  @ApiOperation({ summary: 'Confirm collaboration (creator only)' })
  async confirmApplication(
    @Req() req: { user: RequestUser },
    @Param('id') id: string,
  ): Promise<ApplicationResponse> {
    return this.applicationsService.confirmApplication(id, req.user.userId);
  }
}
