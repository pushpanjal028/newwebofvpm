import mongoose, { type Document, type Model, type Types } from "mongoose";
import { CASHBACK_STATUS, type CashbackStatus } from "@/enums/common.enum";

export interface ICashback {
  coordinatorId: Types.ObjectId;
  referralCount: number;
  threshold: number;
  grossAmount: number;
  processingFee: number;
  netAmount: number;
  status: CashbackStatus;
  eligibleAt: Date;
  processedAt?: Date;
  paymentMethod?: string;
  transactionId?: string;
  paidAt?: Date;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  rejectedBy?: Types.ObjectId;
  rejectedAt?: Date;
  rejectionReason?: string;
  adminNotes?: string;
  isHistorical: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICashbackDocument extends ICashback, Document {
  _id: Types.ObjectId;
}

const cashbackSchema = new mongoose.Schema<ICashbackDocument>(
  {
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    referralCount: { type: Number, required: true },
    threshold: { type: Number, default: 10 },
    grossAmount: { type: Number, default: 200 },
    processingFee: { type: Number, default: 0 },
    netAmount: { type: Number, default: 200 },
    status: {
      type: String,
      enum: Object.values(CASHBACK_STATUS),
      default: CASHBACK_STATUS.ELIGIBLE,
    },
    eligibleAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
    paymentMethod: { type: String },
    transactionId: { type: String },
    paidAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectedAt: { type: Date },
    rejectionReason: { type: String },
    adminNotes: { type: String },
    isHistorical: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// A coordinator can only earn one cashback per threshold (e.g. one for 10 referrals)
cashbackSchema.index({ coordinatorId: 1, threshold: 1 }, { unique: true });
cashbackSchema.index({ createdAt: -1, _id: -1 });

export const Cashback: Model<ICashbackDocument> =
  (mongoose.models.Cashback as Model<ICashbackDocument>) ||
  mongoose.model<ICashbackDocument>("Cashback", cashbackSchema);

export default Cashback;
