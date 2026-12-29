import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { IMemberCard } from "@/db/models/member-card";
import type { IUserDocument } from "@/db/models/user";
import type {
  ApprovalStatus,
  PaymentStatus,
  UserType,
} from "@/enums/common.enum";

export interface SendOtpBody {
  email: string;
}

export interface RegisterUserBody {
  name: string;
  email: string;
  password: string;
  phone: string;
  organization?: string;
  state: string;
  city: string;
  designation: string;
  otp: string;
  photo: string;
  documentProof: string;
  documentProofBack?: string;
}

export interface RegisterPhase3Body {
  name: string;
  email: string;
  password?: string;
  phone: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  photo: string;
  documentProof: string;
  documentProofBack: string;
  coordinatorCode?: string;
  attemptId: string;
  registrationToken?: string;
}

export interface VerifyEmailBody {
  token: string;
}

export interface ResendVerificationBody {
  email: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface ContactBody {
  from_name: string;
  from_email: string;
  message: string;
}

export interface UpdateProfileBody {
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

export interface ChangePasswordBody {
  oldPassword: string;
  newPassword: string;
}

export interface ForgotPasswordSendOtpBody {
  email: string;
}

export interface ResetPasswordWithOtpBody {
  email: string;
  otp: string;
  newPassword: string;
}

export interface GoogleAuthBody {
  token: string;
}

export interface AuthTokenPayload {
  id: string;
  _id: string;
  email: string;
  isAdmin: boolean;
  role: UserType;
}

export interface GoogleRegistrationTokenPayload {
  googleId: string;
  email?: string;
  name?: string;
  picture?: string;
  email_verified?: boolean;
  type: "google_registration";
}

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  userType: UserType;
  membershipId?: string;
  paymentStatus: PaymentStatus;
  approvalStatus: ApprovalStatus;
  photo?: string;
}

export interface UpdatedProfileUserDTO {
  id: string;
  _id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  userType: UserType;
  phone?: string;
  organization?: string;
  state?: string;
  city?: string;
  designation?: string;
  photo?: string;
  documentProof?: string;
  documentProofBack?: string;
  paymentStatus: PaymentStatus;
  paymentReferenceId?: string;
  paymentScreenshot?: string;
  approvalStatus: ApprovalStatus;
  membershipId?: string;
  issueDate?: Date;
  expiryDate?: Date;
}

export interface GoogleProfileDTO {
  name?: string;
  email?: string;
  picture?: string;
}

export interface LoginResult {
  token: string;
  refreshToken: string;
  user: IUserDocument;
}

export type GoogleAuthResult =
  | {
      isNewUser: true;
      registrationToken: string;
      googleData: GoogleProfileDTO;
    }
  | {
      isNewUser: false;
      token: string;
      refreshToken: string;
      user: IUserDocument;
    };

export type UserProfileWithCard = Omit<IUserDocument, "password"> & {
  memberCard?: IMemberCard | null;
};

type TypedHandler<TBody = unknown> = RequestHandler<
  ParamsDictionary,
  unknown,
  TBody
>;

export interface TAuthController {
  sendOtp: TypedHandler<SendOtpBody>;
  registerUser: TypedHandler<RegisterUserBody>;
  registerPhase3: TypedHandler<RegisterPhase3Body>;
  verifyEmailToken: TypedHandler<VerifyEmailBody>;
  resendVerificationEmail: TypedHandler<ResendVerificationBody>;
  login: TypedHandler<LoginBody>;
  submitContactForm: TypedHandler<ContactBody>;
  getCurrentProfile: RequestHandler;
  updateProfile: TypedHandler<UpdateProfileBody>;
  changePassword: TypedHandler<ChangePasswordBody>;
  deleteProfile: RequestHandler;
  forgotPasswordSendOtp: TypedHandler<ForgotPasswordSendOtpBody>;
  resetPasswordWithOtp: TypedHandler<ResetPasswordWithOtpBody>;
  googleAuth: TypedHandler<GoogleAuthBody>;
  refreshToken: RequestHandler;
  logout: RequestHandler;
}
