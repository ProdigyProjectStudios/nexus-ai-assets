import mongoose, { Document, Schema } from 'mongoose';

export type RequestType = 'testimonial' | 'lead-gen' | 'white-label';
export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface IRequest extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  type: RequestType;
  payload: any;
  status: RequestStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const requestSchema = new Schema<IRequest>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['testimonial', 'lead-gen', 'white-label'], required: true },
    payload: { type: Schema.Types.Mixed },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    adminNotes: { type: String },
  },
  { timestamps: true }
);

export const Request = mongoose.models.Request || mongoose.model<IRequest>('Request', requestSchema);
