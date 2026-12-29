import type { Types } from "mongoose";
import { AuditLog } from "@/db/models/audit-log";
import type { IUserDocument } from "@/db/models/user";
import type { AuditLogsPageDTO } from "@/modules/admin/utils/admin.types";

export const auditHelper = {
  async logAdminAction(
    admin: Pick<IUserDocument, "_id" | "email">,
    action: string,
    targetUserId?: Types.ObjectId | string,
    details?: Record<string, unknown>,
    oldValue: Record<string, unknown> | null = null,
    newValue: Record<string, unknown> | null = null,
    ipAddress: string | null = null,
    deviceDetails: string | null = null,
  ): Promise<void> {
    try {
      const newLog = new AuditLog({
        adminId: admin._id,
        adminEmail: admin.email,
        action,
        ...(targetUserId ? { targetUserId } : {}),
        details,
        oldValue,
        newValue,
        ipAddress,
        deviceDetails,
      });
      await newLog.save();
    } catch (error) {
      console.error("❌ Error writing audit log:", error);
    }
  },

  async getAuditLogs(params: {
    page: number;
    limit: number;
  }): Promise<AuditLogsPageDTO> {
    const { page, limit } = params;
    const skipIndex = (page - 1) * limit;

    const [total, logs] = await Promise.all([
      AuditLog.countDocuments(),
      AuditLog.find()
        .populate("targetUserId", "name email")
        .sort({ createdAt: -1 })
        .skip(skipIndex)
        .limit(limit),
    ]);

    return {
      logs,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total,
    };
  },
};
