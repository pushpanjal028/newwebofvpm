import type { ApiResponse } from "@/types/api-response";

export interface MemberCardSummary {
	pdfUrl?: string;
}

export interface ProfileData {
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
	paymentScreenshot?: string;
	paymentReferenceId?: string;
	paymentStatus: string;
	paymentRejectionReason?: string;
	approvalStatus: string;
	membershipId?: string;
	issueDate?: string;
	expiryDate?: string;
	memberCard?: MemberCardSummary;
}

export interface UpdateProfileRequest {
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
}

export interface ChangePasswordRequest {
	oldPassword: string;
	newPassword: string;
}

export type TProfileResponse = ApiResponse<ProfileData>;
export type TUpdateProfileResponse = ApiResponse<{ user: ProfileData }>;
export type TChangePasswordResponse = ApiResponse<null>;
export type TDeleteProfileResponse = ApiResponse<null>;
