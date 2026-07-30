import mongoose, { Document, Schema } from 'mongoose';

export type MessageType = 'text' | 'audio' | 'video';

export interface IMessage extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  fromUserId: mongoose.Types.ObjectId;
  type: MessageType;
  text?: string;
  fileUrl?: string;
  createdAt: Date;
  readAt?: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    fromUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['text', 'audio', 'video'], default: 'text' },
    text: { type: String },
    fileUrl: { type: String },
    readAt: { type: Date },
  },
  { timestamps: true }
);

messageSchema.index({ projectId: 1, createdAt: -1 });

export const Message = mongoose.models.Message || mongoose.model<IMessage>('Message', messageSchema);
