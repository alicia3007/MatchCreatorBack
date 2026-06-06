import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class Review {
  @Prop({ required: true })
  id!: string;

  @Prop({ required: true })
  from!: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating!: number;

  @Prop({ required: true })
  comment!: string;

  @Prop({ required: true })
  date!: string;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
