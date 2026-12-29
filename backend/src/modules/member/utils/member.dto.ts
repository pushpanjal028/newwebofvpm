import type { ICashbackDocument } from "@/db/models/cashback";
import type { IMemberCard } from "@/db/models/member-card";
import type { IUserDocument } from "@/db/models/user";
import type {
  CoordinatorCashbackDTO,
  CoordinatorDashboardDTO,
  CoordinatorDashboardData,
  MemberStatusDTO,
  PublicMemberDTO,
  VerifiedMemberDTO,
} from "@/modules/member/utils/member.types";

export const toPublicMemberDTO = (user: IUserDocument): PublicMemberDTO => ({
  _id: user._id.toString(),
  name: user.name,
  photo: user.photo,
  organization: user.organization,
  state: user.state,
  city: user.city,
  membershipId: user.membershipId,
  approvalStatus: user.approvalStatus,
  designation: user.designation,
});

export const toPublicMemberListDTO = (
  users: IUserDocument[],
): PublicMemberDTO[] => users.map(toPublicMemberDTO);

export const toVerifiedMemberDTO = (
  member: Pick<
    IUserDocument,
    | "_id"
    | "name"
    | "photo"
    | "organization"
    | "state"
    | "city"
    | "membershipId"
    | "approvalStatus"
    | "designation"
    | "issueDate"
    | "expiryDate"
  >,
  memberCard?: IMemberCard | null,
): VerifiedMemberDTO => ({
  _id: member._id.toString(),
  name: member.name,
  photo: member.photo,
  organization: member.organization,
  state: member.state,
  city: member.city,
  membershipId: member.membershipId,
  approvalStatus: member.approvalStatus,
  designation: member.designation,
  issueDate: member.issueDate,
  expiryDate: member.expiryDate,
  ...(memberCard ? { memberCard } : {}),
});

export const toMemberStatusDTO = (user: IUserDocument): MemberStatusDTO => ({
  _id: user._id.toString(),
  name: user.name,
  photo: user.photo,
  organization: user.organization,
  state: user.state,
  city: user.city,
  designation: user.designation,
  paymentStatus: user.paymentStatus,
  approvalStatus: user.approvalStatus,
  membershipId: user.membershipId,
  issueDate: user.issueDate,
  expiryDate: user.expiryDate,
});

export const toCoordinatorCashbackDTO = (
  cashback: ICashbackDocument,
): CoordinatorCashbackDTO => ({
  _id: cashback._id.toString(),
  coordinatorId: cashback.coordinatorId.toString(),
  referralCount: cashback.referralCount,
  threshold: cashback.threshold,
  grossAmount: cashback.grossAmount,
  processingFee: cashback.processingFee,
  netAmount: cashback.netAmount,
  status: cashback.status,
  eligibleAt: cashback.eligibleAt,
  processedAt: cashback.processedAt,
  paymentMethod: cashback.paymentMethod,
  transactionId: cashback.transactionId,
  paidAt: cashback.paidAt,
  rejectionReason: cashback.rejectionReason,
  adminNotes: cashback.adminNotes,
  isHistorical: cashback.isHistorical,
  createdAt: cashback.createdAt,
  updatedAt: cashback.updatedAt,
});

export const toCoordinatorDashboardDTO = (
  dashboard: CoordinatorDashboardData,
): CoordinatorDashboardDTO => ({
  coordinatorCode: dashboard.coordinatorCode,
  totalReferrals: dashboard.totalReferrals,
  pendingReferrals: dashboard.pendingReferrals,
  eligibleReferrals: dashboard.eligibleReferrals,
  threshold: dashboard.threshold,
  cashbackAmount: dashboard.cashbackAmount,
  processingFee: dashboard.processingFee,
  progress: dashboard.progress,
  history: dashboard.history,
  cashbacks: dashboard.cashbacks.map(toCoordinatorCashbackDTO),
});
