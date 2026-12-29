import type { Types } from "mongoose";
import { AuditLog, type IAuditLogDocument } from "@/db/models/audit-log";
import type { IUserDocument } from "@/db/models/user";
import { buildPaginatedResponse } from "@/helpers/pagination";
import {
  createFacetPipeline,
  type FacetPageResult,
} from "@/helpers/query";
import type {
  AuditLogsPageDTO,
  GetAuditLogsQuery,
} from "@/modules/admin/utils/admin.types";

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

  async getAuditLogs(params: GetAuditLogsQuery): Promise<AuditLogsPageDTO> {
    const { page, pageSize, skips } = params;

    const facetResult = await AuditLog.aggregate<
      FacetPageResult<IAuditLogDocument>
    >([
      { $sort: { createdAt: -1, _id: -1 } },
      ...createFacetPipeline(page, skips, pageSize),
    ]);

    const firstPage = facetResult[0];
    const rawItems = firstPage?.items ?? [];
    const total = firstPage?.total ?? 0;

    const logs =
      rawItems.length > 0
        ? await AuditLog.populate(rawItems, {
            path: "targetUserId",
            select: "name email",
          })
        : [];

    return buildPaginatedResponse(logs, total, page, pageSize);
  },
};
