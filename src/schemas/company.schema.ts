import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Review, ReviewSchema } from './review.schema';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Company {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  logo!: string;

  @Prop({ required: true })
  sector!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true })
  budget!: string;

  @Prop({ type: [String], default: [] })
  objectives!: string[];

  @Prop({ default: 0, min: 0, max: 5 })
  rating!: number;

  @Prop({ type: [ReviewSchema], default: [] })
  reviews!: Review[];
}

export const CompanySchema = SchemaFactory.createForClass(Company);
