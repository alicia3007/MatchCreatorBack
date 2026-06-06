import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, Creator, Notification, NotificationType } from '../schemas';
import { CreateNotificationDto } from '../dtos/notification.dto';

type UserRole = 'creator' | 'company';

interface CreatorLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
}

interface CompanyLean {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
}

interface NotificationLean {
  _id: Types.ObjectId;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  campaignId?: string;
  campaignName?: string;
  creatorName?: string;
  read?: boolean;
  timestamp: string;
}

export interface NotificationResponse {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  campaignId?: string;
  campaignName?: string;
  creatorName?: string;
  read: boolean;
  timestamp: string;
}

export interface ClearNotificationsResponse {
  message: string;
  deletedCount: number;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<Notification>,
    @InjectModel(Creator.name)
    private creatorModel: Model<Creator>,
    @InjectModel(Company.name)
    private companyModel: Model<Company>,
  ) {}

  private formatNotification(
    notification: NotificationLean,
  ): NotificationResponse {
    return {
      id: String(notification._id),
      userId: notification.userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      campaignId: notification.campaignId,
      campaignName: notification.campaignName,
      creatorName: notification.creatorName,
      read: notification.read ?? false,
      timestamp: notification.timestamp,
    };
  }

  private async getCurrentProfileId(
    userId: string,
    role: UserRole,
  ): Promise<string> {
    if (role === 'creator') {
      const creator = await this.creatorModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .lean<CreatorLean>()
        .exec();

      if (!creator) {
        throw new NotFoundException('Creator profile not found');
      }

      return String(creator._id);
    }

    const company = await this.companyModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<CompanyLean>()
      .exec();

    if (!company) {
      throw new NotFoundException('Company profile not found');
    }

    return String(company._id);
  }

  async createNotification(
    dto: CreateNotificationDto,
  ): Promise<NotificationResponse> {
    const notification = await this.notificationModel.create({
      userId: dto.userId,
      type: dto.type,
      title: dto.title,
      message: dto.message,
      campaignId: dto.campaignId,
      campaignName: dto.campaignName,
      creatorName: dto.creatorName,
      // read y timestamp siempre generados internamente, no vienen del DTO
      read: false,
      timestamp: new Date().toISOString(),
    });

    const notificationObject = notification.toObject() as NotificationLean;

    return this.formatNotification(notificationObject);
  }

  async getMyNotifications(
    userId: string,
    role: UserRole,
  ): Promise<NotificationResponse[]> {
    const profileId = await this.getCurrentProfileId(userId, role);

    const notifications = await this.notificationModel
      .find({ userId: profileId })
      .sort({ timestamp: -1 })
      .lean<NotificationLean[]>()
      .exec();

    return notifications.map((notification) =>
      this.formatNotification(notification),
    );
  }

  async markAsRead(
    notificationId: string,
    userId: string,
    role: UserRole,
  ): Promise<NotificationResponse> {
    const profileId = await this.getCurrentProfileId(userId, role);

    const notification = await this.notificationModel
      .findById(notificationId)
      .exec();

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== profileId) {
      throw new ForbiddenException('You cannot access this notification');
    }

    notification.read = true;

    const saved = await notification.save();
    const notificationObject = saved.toObject() as NotificationLean;

    return this.formatNotification(notificationObject);
  }

  // NUEVO: PATCH /notifications/mark-all-read
  async markAllAsRead(
    userId: string,
    role: UserRole,
  ): Promise<{ message: string; updatedCount: number }> {
    const profileId = await this.getCurrentProfileId(userId, role);

    const result = await this.notificationModel.updateMany(
      { userId: profileId, read: false },
      { read: true },
    );

    return {
      message: 'All notifications marked as read',
      updatedCount: result.modifiedCount ?? 0,
    };
  }

  async clearAllNotifications(
    userId: string,
    role: UserRole,
  ): Promise<ClearNotificationsResponse> {
    const profileId = await this.getCurrentProfileId(userId, role);

    const result = await this.notificationModel.deleteMany({
      userId: profileId,
    });

    return {
      message: 'Notifications cleared',
      deletedCount: result.deletedCount ?? 0,
    };
  }
}
