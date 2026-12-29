import type { ApiResponse } from "@/types/api-response";

export interface IAdminStatsDTO {
  totalRegistrations: number;
  pendingPayments: number;
  pendingApprovals: number;
  approvedMembers: number;
  rejectedMembers: number;
}

export interface IAdminMemberRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  photo?: string;
  documentProof?: string;
  documentProofBack?: string;
  paymentStatus: string;
  paymentReferenceId?: string;
  paymentScreenshot?: string;
  paymentRejectionReason?: string;
  paymentNotes?: string;
  approvalStatus: string;
  membershipId?: string;
  membershipRejectionReason?: string;
  coordinatorCode?: string;
  accountStatus?: string;
  isEmailVerified?: boolean;
}

export interface IAdminMembersParams {
  page: number;
  limit: number;
  search?: string;
  paymentStatus?: string;
  approvalStatus?: string;
}

export interface IAdminMembersResultDTO {
  members: IAdminMemberRecord[];
  page: number;
  limit: number;
  totalPages: number;
  total: number;
}

export interface IAdminAuditLogRecord {
  _id: string;
  adminEmail: string;
  action: string;
  targetUserId?: { name?: string; email?: string } | null;
  details?: Record<string, unknown>;
  createdAt: string;
}

export interface IAdminAuditLogsResultDTO {
  logs: IAdminAuditLogRecord[];
  totalPages: number;
}

export interface IAdminAnalyticsDTO {
  monthlyGrowth: Array<{ name: string; members: number }>;
  monthlyRevenue: Array<{ name: string; revenue: number }>;
  stateDistribution: Array<{ name: string; value: number }>;
}

export interface IAdminCashbackCoordinator {
  name?: string;
  phone?: string;
}

export interface IAdminCashbackPaymentDetails {
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
}

export interface IAdminCashbackReferredMember {
  name?: string;
  membershipId?: string;
  date: string;
}

export interface IAdminCashbackItem {
  _id: string;
  coordinatorId?: IAdminCashbackCoordinator | null;
  grossAmount: number;
  processingFee: number;
  netAmount: number;
  threshold: number;
  status: string;
  createdAt: string;
  rejectionReason?: string;
  paymentMethod?: string;
  transactionId?: string;
  adminNotes?: string;
  paymentDetails?: IAdminCashbackPaymentDetails | null;
  referredMembers?: IAdminCashbackReferredMember[];
}

export interface IUpdateCashbackStatusRequest {
  cashbackId: string;
  status: string;
  rejectionReason?: string;
  paymentMethod?: string;
  transactionId?: string;
  adminNotes?: string;
  paidAmount?: number;
}

export interface IAdminAccountRecord {
  _id: string;
  name: string;
  email: string;
  adminRole?: string;
}

export interface ICreateAdminRequest {
  email: string;
  name: string;
  password: string;
  role: string;
}

export type TAdminStatsResponse = ApiResponse<IAdminStatsDTO>;
export type TAdminMembersResponse = ApiResponse<IAdminMembersResultDTO>;
export type TAdminAuditLogsResponse = ApiResponse<IAdminAuditLogsResultDTO>;
export type TAdminAnalyticsResponse = ApiResponse<IAdminAnalyticsDTO>;
export type TAdminCashbacksResponse = ApiResponse<IAdminCashbackItem[]>;
export type TAdminAdminsResponse = ApiResponse<IAdminAccountRecord[]>;
