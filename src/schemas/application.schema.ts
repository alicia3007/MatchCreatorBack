import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Application {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Campaign' })
  campaignId!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Creator' })
  creatorId!: Types.ObjectId;

  @Prop({ required: true })
  creatorName!: string;

  @Prop({
    enum: ['sent', 'reviewing', 'accepted', 'confirmed', 'rejected'],
    default: 'sent',
  })
  status!: 'sent' | 'reviewing' | 'accepted' | 'confirmed' | 'rejected';

  @Prop({ required: true })
  appliedDate!: string;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);

ApplicationSchema.index({ creatorId: 1, campaignId: 1 }, { unique: true });
