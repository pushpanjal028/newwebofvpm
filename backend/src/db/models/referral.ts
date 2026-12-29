import mongoose, { type Document, type Model, type Types } from "mongoose";
import {
  PAYMENT_STATUS,
  REFERRAL_SOURCE,
  REFERRAL_STATUS,
  type PaymentStatus,
  type ReferralSource,
  type ReferralStatus,
} from "@/enums/common.enum";

export interface IReferral {
  coordinatorId: Types.ObjectId;
  referredUserId: Types.ObjectId;
  coordinatorCodeUsed: string;
  status: ReferralStatus;
  paymentStatus: PaymentStatus | string;
  eligibleAt?: Date;
  isHistorical: boolean;
  source: ReferralSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReferralDocument extends IReferral, Document {
  _id: Types.ObjectId;
}

const referralSchema = new mongoose.Schema<IReferralDocument>(
  {
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    referredUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    coordinatorCodeUsed: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(REFERRAL_STATUS),
      default: REFERRAL_STATUS.PENDING,
    },
    paymentStatus: {
      type: String,
      default: PAYMENT_STATUS.PENDING,
    },
    eligibleAt: {
      type: Date,
    },
    isHistorical: {
      type: Boolean,
      default: false,
    },
    source: {
      type: String,
      enum: Object.values(REFERRAL_SOURCE),
      default: REFERRAL_SOURCE.CURRENT_SYSTEM,
    },
  },
  { timestamps: true },
);

// A user can only be referred once and cannot be attributed to multiple coordinators
referralSchema.index({ referredUserId: 1 }, { unique: true });
referralSchema.index({ coordinatorId: 1, referredUserId: 1 }, { unique: true });
referralSchema.index({ coordinatorId: 1, status: 1 });

export const Referral: Model<IReferralDocument> =
  (mongoose.models.Referral as Model<IReferralDocument>) ||
  mongoose.model<IReferralDocument>("Referral", referralSchema);

export default Referral;
