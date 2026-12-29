import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { IAuditLogDocument } from "@/db/models/audit-log";
import type { ICashback } from "@/db/models/cashback";
import type { IMemberCard } from "@/db/models/member-card";
import type { IPaymentDetails } from "@/db/models/payment-details";
import type { IUser } from "@/db/models/user";
import type { PaginatedResponseData } from "@/helpers/pagination";
import type {
  AccountStatus,
  AdminReferralEmailType,
  AdminRole,
  ApprovalStatus,
  CashbackStatus,
  PaymentStatus,
} from "@/modules/admin/utils/admin.enum";

export interface AdminResourceParams extends ParamsDictionary {
  id: string;
}

export interface GetAdminMembersQuery {
  page: number;
  pageSize: number;
  skips: number;
  search: string;
  paymentStatus: string;
  approvalStatus: string;
}

export interface GetAuditLogsQuery {
  page: number;
  pageSize: number;
  skips: number;
}

export interface GetAdminCashbacksQuery {
  page: number;
  pageSize: number;
  skips: number;
  status?: string;
}

export interface UpdateMemberDetailsBody {
  name?: string;
  phone?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  photo?: string;
  documentProof?: string;
  documentProofBack?: string;
  paymentScreenshot?: string;
  paymentReferenceId?: string;
  paymentStatus?: PaymentStatus;
}

export interface VerifyPaymentBody {
  status:
    | typeof import("@/enums/common.enum").PAYMENT_STATUS.PAID
    | typeof import("@/enums/common.enum").PAYMENT_STATUS.REJECTED;
  rejectionReason?: string;
  notes?: string;
}

export interface VerifyMembershipBody {
  status:
    | typeof import("@/enums/common.enum").APPROVAL_STATUS.APPROVED
    | typeof import("@/enums/common.enum").APPROVAL_STATUS.REJECTED;
  rejectionReason?: string;
}

export interface UpdateCashbackStatusBody {
  status: CashbackStatus;
  rejectionReason?: string;
  paymentMethod?: string;
  transactionId?: string;
  adminNotes?: string;
  paidAmount?: number;
}

export interface UpdateAccountStatusBody {
  status: AccountStatus;
}

export interface CreateAdminBody {
  email: string;
  name: string;
  role: AdminRole;
  password: string;
}

export interface UpdateAdminRoleBody {
  role: AdminRole;
}

export interface BulkPrintCardsBody {
  userIds: string[];
}

export interface AdminStatsDTO {
  totalRegistrations: number;
  pendingPayments: number;
  pendingApprovals: number;
  approvedMembers: number;
  rejectedMembers: number;
}

export type SanitizedUserDTO = Omit<IUser, "password"> & {
  _id: unknown;
  memberCard?: IMemberCard | null;
};

export type AdminMembersPageDTO = PaginatedResponseData<SanitizedUserDTO>;

export type AuditLogsPageDTO = PaginatedResponseData<IAuditLogDocument>;

export type AdminCashbacksPageDTO =
  PaginatedResponseData<AdminCashbackWithDetailsDTO>;

export interface CashbackReferredMemberDTO {
  _id?: unknown;
  name?: string;
  email?: string;
  phone?: string;
  membershipId?: string;
  approvalStatus?: ApprovalStatus;
  date: Date;
}

export type AdminCashbackWithDetailsDTO = Omit<ICashback, "coordinatorId"> & {
  _id: unknown;
  coordinatorId: unknown;
  paymentDetails: (IPaymentDetails & { _id: unknown }) | null;
  referredMembers: CashbackReferredMemberDTO[];
};

export interface CreatedAdminDTO {
  id: string;
  email: string;
  role?: AdminRole;
}

export interface AnalyticsPointDTO {
  name: string;
  members?: number;
  revenue?: number;
}

export interface StateDistributionPointDTO {
  name: string;
  value: number;
}

export interface AdminAnalyticsDTO {
  monthlyGrowth: AnalyticsPointDTO[];
  monthlyRevenue: AnalyticsPointDTO[];
  stateDistribution: StateDistributionPointDTO[];
}

export interface ReferralHookEmailData {
  type: AdminReferralEmailType;
  coordinatorEmail?: string;
  coordinatorCode?: string;
  eligibleCount: number;
  threshold: number;
  grossAmount: number;
  processingFee: number;
  amount?: number;
  netAmount?: number;
}

type TypedBodyHandler<TBody> = RequestHandler<ParamsDictionary, unknown, TBody>;
type TypedParamsBodyHandler<TBody> = RequestHandler<
  AdminResourceParams,
  unknown,
  TBody
>;

export interface TAdminController {
  getAdminStats: RequestHandler;
  getMembers: RequestHandler;
  getAuditLogs: RequestHandler;
  updateMemberDetails: TypedParamsBodyHandler<UpdateMemberDetailsBody>;
  deleteMemberApplication: RequestHandler<AdminResourceParams>;
  verifyPayment: TypedParamsBodyHandler<VerifyPaymentBody>;
  verifyMembership: TypedParamsBodyHandler<VerifyMembershipBody>;
  getCashbacks: RequestHandler;
  updateCashbackStatus: TypedParamsBodyHandler<UpdateCashbackStatusBody>;
  resetMemberPassword: RequestHandler<AdminResourceParams>;
  forceEmailVerification: RequestHandler<AdminResourceParams>;
  updateAccountStatus: TypedParamsBodyHandler<UpdateAccountStatusBody>;
  getAdmins: RequestHandler;
  createAdmin: TypedBodyHandler<CreateAdminBody>;
  updateAdminRole: TypedParamsBodyHandler<UpdateAdminRoleBody>;
  deleteAdmin: RequestHandler<AdminResourceParams>;
  getAnalytics: RequestHandler;
  bulkPrintCards: TypedBodyHandler<BulkPrintCardsBody>;
}
