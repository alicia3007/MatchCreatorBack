import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type NotificationType = 'application' | 'accepted' | 'rejected';

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true })
  userId!: string;

  @Prop({
    required: true,
    enum: ['application', 'accepted', 'rejected'],
  })
  type!: NotificationType;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  message!: string;

  @Prop()
  campaignId?: string;

  @Prop()
  campaignName?: string;

  @Prop()
  creatorName?: string;

  @Prop({ default: false })
  read!: boolean;

  @Prop({ required: true })
  timestamp!: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

NotificationSchema.index({ userId: 1, timestamp: -1 });
