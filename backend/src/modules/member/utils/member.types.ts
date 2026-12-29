import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ICashbackDocument } from "@/db/models/cashback";
import type { IMemberCard } from "@/db/models/member-card";
import type {
  ApprovalStatus,
  CashbackStatus,
  PaymentStatus,
  ReferralStatus,
} from "@/enums/common.enum";

export interface VerifyMembershipParams extends ParamsDictionary {
  membershipId: string;
}

export interface MemberStatusParams extends ParamsDictionary {
  emailOrPhone: string;
}

export interface GetPublicMembersQuery {
  page: number;
  pageSize: number;
  skips: number;
  search?: string;
  org?: string;
  state?: string;
  city?: string;
}

export interface PublicMemberDTO {
  _id: string;
  name: string;
  photo?: string;
  organization?: string;
  state?: string;
  city?: string;
  membershipId?: string;
  approvalStatus: ApprovalStatus;
  designation?: string;
}

export interface VerifiedMemberDTO {
  _id: string;
  name: string;
  photo?: string;
  organization?: string;
  state?: string;
  city?: string;
  membershipId?: string;
  approvalStatus: ApprovalStatus;
  designation?: string;
  issueDate?: Date;
  expiryDate?: Date;
  memberCard?: IMemberCard;
}

export interface MemberStatusDTO {
  _id: string;
  name: string;
  photo?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  paymentStatus: PaymentStatus;
  approvalStatus: ApprovalStatus;
  membershipId?: string;
  issueDate?: Date;
  expiryDate?: Date;
}

export interface ReferralHistoryItemDTO {
  memberName: string;
  date: Date;
  status: ReferralStatus;
}

export interface CoordinatorCashbackDTO {
  _id: string;
  coordinatorId: string;
  referralCount: number;
  threshold: number;
  grossAmount: number;
  processingFee: number;
  netAmount: number;
  status: CashbackStatus;
  eligibleAt: Date;
  processedAt?: Date;
  paymentMethod?: string;
  transactionId?: string;
  paidAt?: Date;
  rejectionReason?: string;
  adminNotes?: string;
  isHistorical: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoordinatorDashboardDTO {
  coordinatorCode?: string;
  totalReferrals: number;
  pendingReferrals: number;
  eligibleReferrals: number;
  threshold: number;
  cashbackAmount: number;
  processingFee: number;
  progress: number;
  history: ReferralHistoryItemDTO[];
  cashbacks: CoordinatorCashbackDTO[];
}

export interface CoordinatorDashboardData {
  coordinatorCode?: string;
  totalReferrals: number;
  pendingReferrals: number;
  eligibleReferrals: number;
  threshold: number;
  cashbackAmount: number;
  processingFee: number;
  progress: number;
  history: ReferralHistoryItemDTO[];
  cashbacks: ICashbackDocument[];
}

export interface MemberCardPdfInput {
  membershipId?: string;
  name: string;
  designation?: string;
  organization?: string;
  city?: string;
  state?: string;
  phone?: string;
  photoUrl?: string | null;
  localPhotoPath?: string;
  validFromStr?: string;
  validUntilStr?: string;
}

export interface TMemberController {
  getPublicMembers: RequestHandler;
  verifyMembershipId: RequestHandler<VerifyMembershipParams>;
  getMemberStatus: RequestHandler<MemberStatusParams>;
  getCoordinatorDashboard: RequestHandler;
}
