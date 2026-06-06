import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Campaign {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Company' })
  companyId!: Types.ObjectId;

  @Prop({ required: true })
  companyName!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true })
  objective!: string;

  @Prop({ required: true })
  budget!: string;

  @Prop({ required: true })
  startDate!: string;

  @Prop({ required: true })
  endDate!: string;

  @Prop({ type: [String], default: [] })
  creatorType!: string[];

  @Prop({ type: [String], default: [] })
  socialPlatform!: string[];

  @Prop({ type: [String], default: [] })
  requirements!: string[];

  @Prop({ type: [Types.ObjectId], ref: 'Creator', default: [] })
  applicants!: Types.ObjectId[];

  @Prop({
    enum: ['active', 'closed'],
    default: 'active',
  })
  status!: 'active' | 'closed';

  @Prop({ required: false, default: null })
  mainImage?: string;

  @Prop({ required: false, default: null })
  bannerImage?: string;
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);
