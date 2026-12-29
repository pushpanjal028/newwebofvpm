import mongoose, { type Document, type Model, type Types } from "mongoose";
import {
  MEMBER_CARD_EMAIL_STATUS,
  MEMBER_CARD_STATUS,
  type MemberCardEmailStatus,
  type MemberCardStatus,
} from "@/enums/common.enum";

export interface IMemberCard {
  userId: Types.ObjectId;
  cardNumber: string;
  generatedAt: Date;
  validFrom?: Date;
  validUntil?: Date;
  pdfUrl?: string;
  status: MemberCardStatus;
  emailSentAt?: Date;
  emailSendStatus: MemberCardEmailStatus;
  emailLastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMemberCardDocument extends IMemberCard, Document {
  _id: Types.ObjectId;
}

const memberCardSchema = new mongoose.Schema<IMemberCardDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    cardNumber: { type: String, required: true, unique: true },
    generatedAt: { type: Date, default: Date.now },
    validFrom: { type: Date },
    validUntil: { type: Date },
    pdfUrl: { type: String },
    status: {
      type: String,
      enum: Object.values(MEMBER_CARD_STATUS),
      default: MEMBER_CARD_STATUS.ACTIVE,
    },
    emailSentAt: { type: Date },
    emailSendStatus: {
      type: String,
      enum: Object.values(MEMBER_CARD_EMAIL_STATUS),
      default: MEMBER_CARD_EMAIL_STATUS.PENDING,
    },
    emailLastError: { type: String },
  },
  { timestamps: true },
);

export const MemberCard: Model<IMemberCardDocument> =
  (mongoose.models.MemberCard as Model<IMemberCardDocument>) ||
  mongoose.model<IMemberCardDocument>("MemberCard", memberCardSchema);

export default MemberCard;
