import mongoose, { Document, Schema } from 'mongoose';

export type DailyUpdateStatus = 'pending' | 'in-progress' | 'done';

export interface IDailyUpdate extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  dayIndex: number;
  title: string;
  description: string;
  videoUrl?: string;
  status: DailyUpdateStatus;
  clientFeedback?: string;
  iterationApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const dailyUpdateSchema = new Schema<IDailyUpdate>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    dayIndex: { type: Number, required: true, min: 1, max: 14 },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    videoUrl: { type: String },
    status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
    clientFeedback: { type: String },
    iterationApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

dailyUpdateSchema.index({ projectId: 1, dayIndex: 1 }, { unique: true });

export const DailyUpdate = mongoose.models.DailyUpdate || mongoose.model<IDailyUpdate>('DailyUpdate', dailyUpdateSchema);
