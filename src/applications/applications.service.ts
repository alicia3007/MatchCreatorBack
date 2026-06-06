import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Application, Campaign, Company, Creator } from '../schemas';
import {
  CreateApplicationDto,
  UpdateApplicationStatusDto,
} from '../dtos/application.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { ConversationsService } from '../conversations/conversations.service';
import { MessagesService } from '../messages/messages.service';

type ApplicationStatus =
  | 'sent'
  | 'reviewing'
  | 'accepted'
  | 'confirmed'
  | 'rejected';

interface ApplicationLean {
  _id: Types.ObjectId;
  campaignId: Types.ObjectId;
  creatorId: Types.ObjectId;
  creatorName: string;
  status: ApplicationStatus;
  appliedDate: string;
}

interface CampaignLean {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  companyName: string;
  name: string;
  applicants: Types.ObjectId[];
}

interface CreatorLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  avatar?: string;
}

interface CompanyLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  logo?: string;
}

export interface ApplicationResponse {
  id: string;
  campaignId: string;
  creatorId: string;
  creatorName: string;
  status: ApplicationStatus;
  appliedDate: string;
}

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private applicationModel: Model<Application>,
    @InjectModel(Campaign.name)
    private campaignModel: Model<Campaign>,
    @InjectModel(Creator.name)
    private creatorModel: Model<Creator>,
    @InjectModel(Company.name)
    private companyModel: Model<Company>,
    private readonly notificationsService: NotificationsService,
    private readonly conversationsService: ConversationsService,
    private readonly messagesService: MessagesService,
  ) {}

  private formatApplication(application: ApplicationLean): ApplicationResponse {
    return {
      id: String(application._id),
      campaignId: String(application.campaignId),
      creatorId: String(application.creatorId),
      creatorName: application.creatorName,
      status: application.status,
      appliedDate: application.appliedDate,
    };
  }

  private async getCreatorByUserId(userId: string): Promise<CreatorLean> {
    const creator = await this.creatorModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<CreatorLean>()
      .exec();

    if (!creator) {
      throw new NotFoundException('Creator profile not found');
    }

    return creator;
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

  async createApplication(
    userId: string,
    dto: CreateApplicationDto,
  ): Promise<ApplicationResponse> {
    const creator = await this.getCreatorByUserId(userId);

    const campaign = await this.campaignModel
      .findById(dto.campaignId)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    const existingApplication = await this.applicationModel
      .findOne({
        creatorId: creator._id,
        campaignId: campaign._id,
      })
      .lean<ApplicationLean>()
      .exec();

    if (existingApplication) {
      throw new ConflictException('You have already applied to this campaign');
    }

    const application = await this.applicationModel.create({
      creatorId: creator._id,
      campaignId: campaign._id,
      creatorName: creator.name,
      status: 'sent',
      appliedDate: new Date().toISOString().slice(0, 10),
    });

    const alreadyInApplicants = (campaign.applicants ?? []).some(
      (id) => String(id) === String(creator._id),
    );

    if (!alreadyInApplicants) {
      await this.campaignModel.findByIdAndUpdate(campaign._id, {
        $push: { applicants: creator._id },
      });
    }

    const companyProfile = await this.companyModel
      .findById(campaign.companyId)
      .lean<CompanyLean>()
      .exec();

    try {
      if (companyProfile) {
        const convEmpresa =
          await this.conversationsService.getOrCreateSystemConversation(
            String(companyProfile._id),
            companyProfile.name,
            companyProfile.logo ?? '',
            'company',
            String(campaign._id),
          );

        await this.messagesService.sendSystemMessage(
          convEmpresa.id,
          `${creator.name} se ha postulado a tu campaña "${campaign.name}". Revisa su perfil y acepta o rechaza la colaboración.`,
        );
      }
    } catch (error) {
      console.error('Error sending application message to company:', error);
    }

    try {
      const convCreator =
        await this.conversationsService.getOrCreateSystemConversation(
          String(creator._id),
          creator.name,
          creator.avatar ?? '',
          'creator',
          String(campaign._id),
        );

      await this.messagesService.sendSystemMessage(
        convCreator.id,
        `Te has postulado a la campaña "${campaign.name}" de ${campaign.companyName}. La empresa revisará tu perfil y te notificaremos cuando haya una respuesta.`,
      );
    } catch (error) {
      console.error('Error sending application message to creator:', error);
    }

    await this.notificationsService.createNotification({
      userId: String(campaign.companyId),
      type: 'application',
      title: 'Nueva postulación',
      message: `${creator.name} se postuló a ${campaign.name}.`,
      campaignId: String(campaign._id),
      campaignName: campaign.name,
      creatorName: creator.name,
    });

    return this.formatApplication(application.toObject() as ApplicationLean);
  }

  async updateApplicationStatus(
    applicationId: string,
    userId: string,
    dto: UpdateApplicationStatusDto,
  ): Promise<ApplicationResponse> {
    const company = await this.getCompanyByUserId(userId);

    const application = await this.applicationModel
      .findById(applicationId)
      .lean<ApplicationLean>()
      .exec();

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    const campaign = await this.campaignModel
      .findById(application.campaignId)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (String(campaign.companyId) !== String(company._id)) {
      throw new ForbiddenException(
        'You can only update applications for your own campaigns',
      );
    }

    const updated = await this.applicationModel
      .findByIdAndUpdate(
        applicationId,
        { status: dto.status },
        { returnDocument: 'after' },
      )
      .lean<ApplicationLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('Application not found');
    }

    const statusChanged = application.status !== dto.status;

    if (statusChanged && dto.status === 'accepted') {
      const creatorProfile = await this.creatorModel
        .findById(application.creatorId)
        .lean<CreatorLean>()
        .exec();

      try {
        const convEmpresa =
          await this.conversationsService.getOrCreateSystemConversation(
            String(company._id),
            company.name,
            company.logo ?? '',
            'company',
            String(campaign._id),
          );

        await this.messagesService.sendSystemMessage(
          convEmpresa.id,
          `Aceptaste a ${application.creatorName} para la campaña "${campaign.name}". Estamos esperando su confirmación.`,
        );
      } catch (error) {
        console.error('Error sending acceptance message to company:', error);
      }

      try {
        if (creatorProfile) {
          const convCreator =
            await this.conversationsService.getOrCreateSystemConversation(
              String(creatorProfile._id),
              creatorProfile.name,
              creatorProfile.avatar ?? '',
              'creator',
              String(campaign._id),
            );

          await this.messagesService.sendSystemMessage(
            convCreator.id,
            `¡Buenas noticias! Tu postulación a la campaña "${campaign.name}" de ${campaign.companyName} fue aceptada. ¿Deseas confirmar tu participación?`,
          );
        }
      } catch (error) {
        console.error('Error sending acceptance message to creator:', error);
      }

      await this.notificationsService.createNotification({
        userId: String(application.creatorId),
        type: 'accepted',
        title: 'Postulación aceptada',
        message: `Tu postulación a ${campaign.name} fue aceptada.`,
        campaignId: String(campaign._id),
        campaignName: campaign.name,
      });
    }

    if (statusChanged && dto.status === 'rejected') {
      await this.notificationsService.createNotification({
        userId: String(application.creatorId),
        type: 'rejected',
        title: 'Postulación rechazada',
        message: `Tu postulación a ${campaign.name} fue rechazada.`,
        campaignId: String(campaign._id),
        campaignName: campaign.name,
      });
    }

    return this.formatApplication(updated);
  }

  async getApplicationsByCreator(
    userId: string,
  ): Promise<ApplicationResponse[]> {
    const creator = await this.getCreatorByUserId(userId);

    const applications = await this.applicationModel
      .find({ creatorId: creator._id })
      .lean<ApplicationLean[]>()
      .exec();

    return applications.map((application) =>
      this.formatApplication(application),
    );
  }

  async getApplicationsByCreatorId(
    creatorId: string,
  ): Promise<ApplicationResponse[]> {
    const applications = await this.applicationModel
      .find({ creatorId: new Types.ObjectId(creatorId) })
      .lean<ApplicationLean[]>()
      .exec();

    return applications.map((application) =>
      this.formatApplication(application),
    );
  }

  async getApplicationsForCampaign(
    campaignId: string,
    userId: string,
  ): Promise<ApplicationResponse[]> {
    const company = await this.getCompanyByUserId(userId);

    const campaign = await this.campaignModel
      .findById(campaignId)
      .lean<CampaignLean>()
      .exec();

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (String(campaign.companyId) !== String(company._id)) {
      throw new ForbiddenException(
        'You can only view applications for your own campaigns',
      );
    }

    const applications = await this.applicationModel
      .find({ campaignId: campaign._id })
      .lean<ApplicationLean[]>()
      .exec();

    return applications.map((application) =>
      this.formatApplication(application),
    );
  }

  async getApplicantsForCampaign(
    campaignId: string,
  ): Promise<ApplicationResponse[]> {
    const applications = await this.applicationModel
      .find({ campaignId: new Types.ObjectId(campaignId) })
      .lean<ApplicationLean[]>()
      .exec();

    return applications.map((application) =>
      this.formatApplication(application),
    );
  }

  async getApplicationById(id: string): Promise<ApplicationResponse> {
    const application = await this.applicationModel
      .findById(id)
      .lean<ApplicationLean>()
      .exec();

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return this.formatApplication(application);
  }

  async confirmApplication(
    applicationId: string,
    userId: string,
  ): Promise<ApplicationResponse> {
    const creator = await this.getCreatorByUserId(userId);

    const application = await this.applicationModel
      .findById(applicationId)
      .lean<ApplicationLean>()
      .exec();

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (String(application.creatorId) !== String(creator._id)) {
      throw new ForbiddenException(
        'You can only confirm your own applications',
      );
    }

    if (application.status !== 'accepted') {
      throw new ForbiddenException(
        'Only accepted applications can be confirmed',
      );
    }

    const updated = await this.applicationModel
      .findByIdAndUpdate(
        applicationId,
        { status: 'confirmed' },
        { returnDocument: 'after' },
      )
      .lean<ApplicationLean>()
      .exec();

    if (!updated) {
      throw new NotFoundException('Application not found');
    }

    const campaign = await this.campaignModel
      .findById(application.campaignId)
      .lean<CampaignLean>()
      .exec();

    if (campaign) {
      const company = await this.companyModel
        .findById(campaign.companyId)
        .lean<CompanyLean>()
        .exec();

      try {
        if (company) {
          const convEmpresa =
            await this.conversationsService.getOrCreateSystemConversation(
              String(company._id),
              company.name,
              company.logo ?? '',
              'company',
              String(campaign._id),
            );

          await this.messagesService.sendSystemMessage(
            convEmpresa.id,
            `¡${creator.name} confirmó su participación en "${campaign.name}"! Ya puedes contactarlo directamente.`,
          );
        }
      } catch (error) {
        console.error('Error sending confirmation message to company:', error);
      }

      try {
        const convCreator =
          await this.conversationsService.getOrCreateSystemConversation(
            String(creator._id),
            creator.name,
            creator.avatar ?? '',
            'creator',
            String(campaign._id),
          );

        await this.messagesService.sendSystemMessage(
          convCreator.id,
          `¡Felicitaciones! Eres parte de la campaña "${campaign.name}" de ${campaign.companyName}. Ya puedes contactar a la empresa directamente.`,
        );
      } catch (error) {
        console.error('Error sending confirmation message to creator:', error);
      }
    }

    return this.formatApplication(updated);
  }
}
