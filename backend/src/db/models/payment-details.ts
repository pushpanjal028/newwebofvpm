import mongoose, { type Document, type Model, type Types } from "mongoose";
import {
  PAYMENT_DETAILS_VERIFICATION_STATUS,
  type PaymentDetailsVerificationStatus,
} from "@/enums/common.enum";

export interface IPaymentDetails {
  userId: Types.ObjectId;
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
  verificationStatus: PaymentDetailsVerificationStatus;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPaymentDetailsDocument extends IPaymentDetails, Document {
  _id: Types.ObjectId;
}

const paymentDetailsSchema = new mongoose.Schema<IPaymentDetailsDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    accountHolderName: { type: String },
    bankName: { type: String },
    accountNumber: { type: String },
    IFSC: { type: String },
    UPI: { type: String },
    qrCodeReference: { type: String },
    verificationStatus: {
      type: String,
      enum: Object.values(PAYMENT_DETAILS_VERIFICATION_STATUS),
      default: PAYMENT_DETAILS_VERIFICATION_STATUS.NOT_ADDED,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    verifiedAt: { type: Date },
  },
  { timestamps: true },
);

export const PaymentDetails: Model<IPaymentDetailsDocument> =
  (mongoose.models.PaymentDetails as Model<IPaymentDetailsDocument>) ||
  mongoose.model<IPaymentDetailsDocument>(
    "PaymentDetails",
    paymentDetailsSchema,
  );

export default PaymentDetails;
