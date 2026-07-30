import mongoose, { Document, Schema } from 'mongoose';

export type SetupItemType = 'logo' | 'urls' | 'accounts' | 'domains' | 'misc';
export type SetupItemStatus = 'pending' | 'submitted' | 'approved';

export interface ISetupItem extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  type: SetupItemType;
  label: string;
  description?: string;
  value?: string;
  fileUrl?: string;
  status: SetupItemStatus;
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

const setupItemSchema = new Schema<ISetupItem>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    type: { type: String, enum: ['logo', 'urls', 'accounts', 'domains', 'misc'], required: true },
    label: { type: String, required: true },
    description: { type: String },
    value: { type: String },
    fileUrl: { type: String },
    status: { type: String, enum: ['pending', 'submitted', 'approved'], default: 'pending' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SetupItem = mongoose.models.SetupItem || mongoose.model<ISetupItem>('SetupItem', setupItemSchema);
