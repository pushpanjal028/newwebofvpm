import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IRewardConfig {
  requiredReferrals: number;
  grossCashback: number;
  processingFee: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRewardConfigDocument extends IRewardConfig, Document {
  _id: Types.ObjectId;
}

const rewardConfigSchema = new mongoose.Schema<IRewardConfigDocument>(
  {
    requiredReferrals: { type: Number, default: 10 },
    grossCashback: { type: Number, default: 200 },
    processingFee: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const RewardConfig: Model<IRewardConfigDocument> =
  (mongoose.models.RewardConfig as Model<IRewardConfigDocument>) ||
  mongoose.model<IRewardConfigDocument>("RewardConfig", rewardConfigSchema);

export default RewardConfig;
