import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class ConversationParticipant {
  @Prop({ required: true })
  id!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ default: '' })
  avatar!: string;

  @Prop({
    required: true,
    enum: ['creator', 'company', 'system'],
  })
  type!: 'creator' | 'company' | 'system';
}

export const ConversationParticipantSchema = SchemaFactory.createForClass(
  ConversationParticipant,
);

@Schema({ _id: false })
export class ConversationLastMessage {
  @Prop({ required: true })
  id!: string;

  @Prop({ required: true })
  conversationId!: string;

  @Prop({ required: true })
  senderId!: string;

  @Prop({ required: true })
  senderName!: string;

  @Prop({ default: '' })
  senderAvatar!: string;

  @Prop({ required: true })
  text!: string;

  @Prop({ required: true })
  timestamp!: string;

  @Prop({ default: false })
  read!: boolean;
}

export const ConversationLastMessageSchema = SchemaFactory.createForClass(
  ConversationLastMessage,
);

@Schema({ timestamps: true })
export class Conversation {
  @Prop({
    type: [ConversationParticipantSchema],
    validate: {
      validator: (v: unknown[]) => v.length >= 2,
      message: 'A conversation must have at least 2 participants',
    },
  })
  participants!: ConversationParticipant[];

  @Prop({
    type: ConversationLastMessageSchema,
    required: false,
  })
  lastMessage?: ConversationLastMessage;

  // ID de la campaña asociada (solo en conversaciones del sistema)
  @Prop({ type: String, default: null })
  campaignId?: string | null;

  @Prop({ default: 0 })
  unreadCount!: number;

  @Prop({ type: Object, default: {} })
  unreadByUser!: Record<string, number>;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
