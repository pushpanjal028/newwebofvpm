import type { ApiResponse } from "@/types/api-response";
import type { PaginatedResponse } from "@/types/pagination";

export interface IListPublicMembersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  org?: string;
  state?: string;
  city?: string;
}

export type TInfiniteMembersParams = Omit<IListPublicMembersParams, "page">;

export interface IPublicMemberDTO {
  _id: string;
  name: string;
  photo?: string;
  organization?: string;
  state: string;
  city: string;
  designation: string;
  membershipId: string;
  approvalStatus: string;
}

export interface IVerifiedMemberDTO {
  name: string;
  photo?: string;
  organization?: string;
  state: string;
  city: string;
  designation: string;
  membershipId: string;
  approvalStatus: string;
  issueDate?: string;
  expiryDate?: string;
  memberCard?: {
    pdfUrl: string;
  };
}

export interface IMemberStatusDTO {
  name: string;
  photo?: string;
  organization?: string;
  state: string;
  city: string;
  designation: string;
  paymentStatus: string;
  approvalStatus: string;
  membershipId?: string;
}

export interface ICoordinatorCashbackItem {
  _id: string;
  threshold: number;
  createdAt: string;
  status: string;
  grossAmount: number;
  processingFee: number;
  netAmount: number;
  paidAt?: string;
  paymentMethod?: string;
  transactionId?: string;
  rejectionReason?: string;
}

export interface ICoordinatorHistoryItem {
  memberName: string;
  date: string;
  status: string;
}

export interface ICoordinatorDashboardDTO {
  coordinatorCode: string;
  eligibleReferrals: number;
  threshold: number;
  cashbackAmount: number;
  progress: number;
  cashbacks?: ICoordinatorCashbackItem[];
  history?: ICoordinatorHistoryItem[];
}

export type TPublicMembersResponse = ApiResponse<
  PaginatedResponse<IPublicMemberDTO>
>;
export type TVerifiedMemberResponse = ApiResponse<IVerifiedMemberDTO>;
export type TMemberStatusResponse = ApiResponse<IMemberStatusDTO>;
export type TCoordinatorDashboardResponse =
  ApiResponse<ICoordinatorDashboardDTO>;
