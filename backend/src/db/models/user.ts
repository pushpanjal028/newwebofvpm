import mongoose, { type Document, type Model, type Types } from "mongoose";
import {
  ACCOUNT_STATUS,
  ADMIN_ROLE,
  APPROVAL_STATUS,
  AUTH_PROVIDER,
  PAYMENT_STATUS,
  type AccountStatus,
  type AdminRole,
  type ApprovalStatus,
  type AuthProvider,
  type PaymentStatus,
} from "@/enums/common.enum";

export interface IUser {
  name: string;
  email: string;
  password?: string;

  // Auth Provider
  authProvider: AuthProvider;
  googleId?: string;
  externalUserId?: string;
  phone?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;

  // Uploaded paths
  photo?: string;
  documentProof?: string;
  documentProofBack?: string;

  // Membership details
  membershipFee: number;
  paymentStatus: PaymentStatus;
  paymentReferenceId?: string;
  paymentScreenshot?: string;
  paymentVerifiedAt?: Date;
  paymentRejectionReason?: string;
  paymentNotes?: string;
  verifiedBy?: Types.ObjectId;

  // Verification and ID Card
  approvalStatus: ApprovalStatus;
  membershipId?: string;
  issueDate?: Date;
  expiryDate?: Date;
  membershipRejectionReason?: string;

  // Role & Account Status
  isAdmin: boolean;
  adminRole?: AdminRole;
  accountStatus: AccountStatus;
  passwordVersion: number;

  // Referral System
  coordinatorCode?: string;
  referredBy?: Types.ObjectId;

  // Email Verification
  isEmailVerified: boolean;
  emailVerificationTokenHash?: string;
  emailVerificationExpires?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

const userSchema = new mongoose.Schema<IUserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },

    // Auth Provider
    authProvider: {
      type: String,
      enum: Object.values(AUTH_PROVIDER),
      default: AUTH_PROVIDER.LOCAL,
    },
    googleId: { type: String, unique: true, sparse: true },
    externalUserId: { type: String, unique: true, sparse: true },
    phone: { type: String },
    organization: { type: String },
    state: { type: String },
    city: { type: String },
    designation: { type: String },

    // Uploaded paths
    photo: { type: String },
    documentProof: { type: String },
    documentProofBack: { type: String },

    // Membership details
    membershipFee: { type: Number, default: 100 },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    paymentReferenceId: { type: String, unique: true, sparse: true },
    paymentScreenshot: { type: String },
    paymentVerifiedAt: { type: Date },
    paymentRejectionReason: { type: String },
    paymentNotes: { type: String },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Verification and ID Card
    approvalStatus: {
      type: String,
      enum: Object.values(APPROVAL_STATUS),
      default: APPROVAL_STATUS.PENDING,
    },
    membershipId: { type: String, unique: true, sparse: true },
    issueDate: { type: Date },
    expiryDate: { type: Date },
    membershipRejectionReason: { type: String },

    // Role & Account Status
    isAdmin: { type: Boolean, default: false },
    adminRole: {
      type: String,
      enum: Object.values(ADMIN_ROLE),
    },
    accountStatus: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.ACTIVE,
    },
    passwordVersion: { type: Number, default: 0 },

    // Referral System
    coordinatorCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Email Verification
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String },
    emailVerificationExpires: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ emailVerificationTokenHash: 1 }, { sparse: true });
userSchema.index({ isAdmin: 1, createdAt: -1, _id: -1 });
userSchema.index({
  isAdmin: 1,
  paymentStatus: 1,
  approvalStatus: 1,
  createdAt: -1,
  _id: -1,
});

export const User: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument>) ||
  mongoose.model<IUserDocument>("User", userSchema);

export default User;
