import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Application,
  ApplicationSchema,
  Campaign,
  CampaignSchema,
  Company,
  CompanySchema,
  Creator,
  CreatorSchema,
} from '../schemas';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
      { name: Campaign.name, schema: CampaignSchema },
      { name: Creator.name, schema: CreatorSchema },
      { name: Company.name, schema: CompanySchema },
    ]),
    NotificationsModule,
    ConversationsModule,
    MessagesModule,
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationsService],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
