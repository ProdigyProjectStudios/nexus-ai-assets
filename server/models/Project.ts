import mongoose, { Document, Schema } from 'mongoose';

export type ProjectStatus = 'active' | 'paused' | 'completed';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface IPaymentBreakdown {
  label: string;
  amount: number;
  status: PaymentStatus;
  dueDate?: Date;
}

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  name: string;
  status: ProjectStatus;
  priceTotal: number;
  paymentBreakdown: IPaymentBreakdown[];
  contractUrl?: string;
  scopeUrl?: string;
  roadmapStartDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentBreakdownSchema = new Schema<IPaymentBreakdown>(
  {
    label: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    dueDate: { type: Date },
  },
  { _id: false }
);

const projectSchema = new Schema<IProject>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    status: { type: String, enum: ['active', 'paused', 'completed'], default: 'active' },
    priceTotal: { type: Number, default: 0 },
    paymentBreakdown: [paymentBreakdownSchema],
    contractUrl: { type: String },
    scopeUrl: { type: String },
    roadmapStartDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Project = mongoose.models.Project || mongoose.model<IProject>('Project', projectSchema);
