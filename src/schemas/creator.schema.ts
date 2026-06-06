import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Review, ReviewSchema } from './review.schema';
import { Types } from 'mongoose';

@Schema({ _id: false })
export class SocialMedia {
  @Prop({ required: true })
  platform!: string;

  @Prop({ required: true, min: 0, default: 0 })
  followers!: number;

  @Prop({ required: true })
  url!: string;
}

export const SocialMediaSchema = SchemaFactory.createForClass(SocialMedia);

@Schema({ _id: false })
export class Pricing {
  @Prop({ required: true })
  platform!: string;

  @Prop({ required: true, min: 0, default: 0 })
  perPost!: number;

  @Prop({ required: true, min: 0, default: 0 })
  perStory!: number;

  @Prop({ required: true, min: 0, default: 0 })
  perLive!: number;
}

export const PricingSchema = SchemaFactory.createForClass(Pricing);

@Schema({ timestamps: true })
export class Creator {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true })
  email!: string;

  @Prop()
  avatar!: string;

  @Prop({ required: true })
  publicName!: string;

  @Prop()
  bio!: string;

  @Prop({ type: [String], default: [] })
  contentType!: string[];

  @Prop({ type: [SocialMediaSchema], default: [] })
  socialMedia!: SocialMedia[];

  @Prop()
  experience!: string;

  @Prop({ type: [String], default: [] })
  portfolio!: string[];

  @Prop()
  availability!: string;

  @Prop({ default: 0, min: 0, max: 5 })
  rating!: number;

  @Prop({ type: [ReviewSchema], default: [] })
  reviews!: Review[];

  @Prop()
  birthDate?: string;

  @Prop({ min: 0 })
  age?: number;

  @Prop()
  city?: string;

  @Prop()
  education?: string;

  @Prop({ type: [PricingSchema], default: [] })
  pricing!: Pricing[];
}

export const CreatorSchema = SchemaFactory.createForClass(Creator);
