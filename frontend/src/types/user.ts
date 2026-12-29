import type { USER_TYPE } from "@/lib/constants/cookies";

export interface IUser {
  _id: string;
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  userType: USER_TYPE;
  adminRole?: string;
  membershipId?: string;
  paymentStatus: string;
  paymentRejectionReason?: string;
  approvalStatus: string;
  photo?: string;
  phone?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  documentProof?: string;
  documentProofBack?: string;
  paymentScreenshot?: string;
  paymentReferenceId?: string;
  issueDate?: string;
  expiryDate?: string;
  memberCard?: {
    pdfUrl?: string;
  };
}
