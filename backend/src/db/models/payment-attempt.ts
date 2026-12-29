import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IPaymentAttempt {
  paymentAttemptId: string;
  keys: string[];
  createdAt: Date;
}

export interface IPaymentAttemptDocument extends IPaymentAttempt, Document {
  _id: Types.ObjectId;
}

const paymentAttemptSchema = new mongoose.Schema<IPaymentAttemptDocument>({
  paymentAttemptId: {
    type: String,
    required: true,
    unique: true,
  },
  keys: [
    {
      type: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // Automatically delete abandoned attempts after 24 hours
  },
});

export const PaymentAttempt: Model<IPaymentAttemptDocument> =
  (mongoose.models.PaymentAttempt as Model<IPaymentAttemptDocument>) ||
  mongoose.model<IPaymentAttemptDocument>(
    "PaymentAttempt",
    paymentAttemptSchema,
  );

export default PaymentAttempt;
