import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import mongoose from "mongoose";
import { ERROR_CODES } from "@/constants/error-codes";
import { User, type IUserDocument } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import { auditHelper } from "@/modules/admin/helpers/audit.helper";
import {
  ADMIN_CONFIG,
  ADMIN_RESPONSE_MESSAGES,
} from "@/modules/admin/utils/admin.constant";
import { toCreatedAdminDTO } from "@/modules/admin/utils/admin.dto";
import {
  ACCOUNT_STATUS,
  APPROVAL_STATUS,
  PAYMENT_STATUS,
  type AdminRole,
} from "@/modules/admin/utils/admin.enum";
import type {
  AdminAnalyticsDTO,
  AdminStatsDTO,
  AnalyticsPointDTO,
  CreatedAdminDTO,
  CreateAdminBody,
} from "@/modules/admin/utils/admin.types";

interface MonthlyAggregationRow {
  _id: { year: number; month: number };
  members?: number;
  revenue?: number;
}

interface StateAggregationRow {
  _id: string;
  count: number;
}

function formatMonthlySeries(
  rows: MonthlyAggregationRow[],
  key: "members" | "revenue",
): AnalyticsPointDTO[] {
  return rows.map((item) => ({
    name: `${ADMIN_CONFIG.ANALYTICS_MONTH_NAMES[item._id.month - 1]} ${item._id.year}`,
    [key]: item[key],
  }));
}

export const adminManagementHelper = {
  async getAdminStats(): Promise<AdminStatsDTO> {
    const [
      totalRegistrations,
      pendingPayments,
      pendingApprovals,
      approvedMembers,
      rejectedMembers,
    ] = await Promise.all([
      User.countDocuments({ isAdmin: false }),
      User.countDocuments({
        paymentStatus: PAYMENT_STATUS.VERIFICATION_PENDING,
        isAdmin: false,
      }),
      User.countDocuments({
        approvalStatus: APPROVAL_STATUS.PENDING,
        paymentStatus: PAYMENT_STATUS.PAID,
        isAdmin: false,
      }),
      User.countDocuments({
        approvalStatus: APPROVAL_STATUS.APPROVED,
        isAdmin: false,
      }),
      User.countDocuments({
        approvalStatus: APPROVAL_STATUS.REJECTED,
        isAdmin: false,
      }),
    ]);

    return {
      totalRegistrations,
      pendingPayments,
      pendingApprovals,
      approvedMembers,
      rejectedMembers,
    };
  },

  async getAnalytics(): Promise<AdminAnalyticsDTO> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(
      sixMonthsAgo.getMonth() - ADMIN_CONFIG.ANALYTICS_MONTHS_WINDOW,
    );
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [monthlyGrowthData, monthlyRevenueData, stateDistributionData] =
      await Promise.all([
        User.aggregate<MonthlyAggregationRow>([
          {
            $match: {
              createdAt: { $gte: sixMonthsAgo },
              isAdmin: { $ne: true },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              members: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]),
        User.aggregate<MonthlyAggregationRow>([
          {
            $match: {
              paymentStatus: PAYMENT_STATUS.PAID,
              createdAt: { $gte: sixMonthsAgo },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              revenue: { $sum: "$membershipFee" },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]),
        User.aggregate<StateAggregationRow>([
          {
            $match: {
              state: { $exists: true, $ne: "" },
              isAdmin: { $ne: true },
            },
          },
          { $group: { _id: "$state", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    return {
      monthlyGrowth: formatMonthlySeries(monthlyGrowthData, "members"),
      monthlyRevenue: formatMonthlySeries(monthlyRevenueData, "revenue"),
      stateDistribution: stateDistributionData.map((item) => ({
        name: item._id,
        value: item.count,
      })),
    };
  },

  async getAdmins(): Promise<IUserDocument[]> {
    return User.find({ isAdmin: true })
      .select("-password")
      .sort({ createdAt: -1 });
  },

  async createAdmin(
    adminUser: IUserDocument,
    input: CreateAdminBody,
  ): Promise<CreatedAdminDTO> {
    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.ADMIN_ALREADY_EXISTS,
        httpStatus.CONFLICT,
        ERROR_CODES.CONFLICT,
      );
    }

    const salt = await bcrypt.genSalt(ADMIN_CONFIG.BCRYPT_SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(input.password, salt);

    const newAdmin = new User({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      isAdmin: true,
      adminRole: input.role,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
    });

    await newAdmin.save();

    await auditHelper.logAdminAction(adminUser, "ADMIN_CREATED", newAdmin._id, {
      role: newAdmin.adminRole,
      email: newAdmin.email,
    });

    return toCreatedAdminDTO(newAdmin);
  },

  async updateAdminRole(
    adminUser: IUserDocument,
    id: string,
    role: AdminRole,
  ): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_ADMIN_ID,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const adminToUpdate = await User.findById(id);
    if (!adminToUpdate || !adminToUpdate.isAdmin) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.ADMIN_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const oldValue = { adminRole: adminToUpdate.adminRole };
    adminToUpdate.adminRole = role;
    const newValue = { adminRole: adminToUpdate.adminRole };

    await adminToUpdate.save();

    await auditHelper.logAdminAction(
      adminUser,
      "ADMIN_ROLE_UPDATED",
      adminToUpdate._id,
      {},
      oldValue,
      newValue,
    );
  },

  async deleteAdmin(adminUser: IUserDocument, id: string): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_ADMIN_ID,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const adminToDelete = await User.findById(id);
    if (!adminToDelete || !adminToDelete.isAdmin) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.ADMIN_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    await User.findByIdAndDelete(id);

    await auditHelper.logAdminAction(
      adminUser,
      "ADMIN_DELETED",
      adminToDelete._id,
      { email: adminToDelete.email },
    );
  },
};
