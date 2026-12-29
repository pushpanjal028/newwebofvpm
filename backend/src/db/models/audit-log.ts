import mongoose, { type Document, type Model, type Types } from "mongoose";

export interface IAuditLog {
  adminId: Types.ObjectId;
  adminEmail: string;
  action: string;
  targetUserId?: Types.ObjectId;
  details?: Record<string, unknown>;
  oldValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  ipAddress?: string | null;
  deviceDetails?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAuditLogDocument extends IAuditLog, Document {
  _id: Types.ObjectId;
}

const auditLogSchema = new mongoose.Schema<IAuditLogDocument>(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    adminEmail: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    oldValue: {
      type: mongoose.Schema.Types.Mixed,
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
    },
    deviceDetails: {
      type: String,
    },
  },
  { timestamps: true },
);

auditLogSchema.index({ createdAt: -1, _id: -1 });

export const AuditLog: Model<IAuditLogDocument> =
  (mongoose.models.AuditLog as Model<IAuditLogDocument>) ||
  mongoose.model<IAuditLogDocument>("AuditLog", auditLogSchema);

export default AuditLog;
