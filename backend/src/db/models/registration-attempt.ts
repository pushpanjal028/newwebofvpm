import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IRegistrationAttempt {
  attemptId: string;
  keys: string[];
  createdAt: Date;
}

export interface IRegistrationAttemptDocument
  extends IRegistrationAttempt, Document {
  _id: Types.ObjectId;
}

const registrationAttemptSchema =
  new mongoose.Schema<IRegistrationAttemptDocument>({
    attemptId: {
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

export const RegistrationAttempt: Model<IRegistrationAttemptDocument> =
  (mongoose.models
    .RegistrationAttempt as Model<IRegistrationAttemptDocument>) ||
  mongoose.model<IRegistrationAttemptDocument>(
    "RegistrationAttempt",
    registrationAttemptSchema,
  );

export default RegistrationAttempt;
