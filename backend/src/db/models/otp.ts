import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IOtp {
  email: string;
  otp: string;
  createdAt: Date;
}

export interface IOtpDocument extends IOtp, Document {
  _id: Types.ObjectId;
}

const otpSchema = new mongoose.Schema<IOtpDocument>({
  email: {
    type: String,
    required: true,
    index: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600, // Expires automatically after 10 minutes (600 seconds)
  },
});

export const OTP: Model<IOtpDocument> =
  (mongoose.models.OTP as Model<IOtpDocument>) ||
  mongoose.model<IOtpDocument>("OTP", otpSchema);

export default OTP;
