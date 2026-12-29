import type { ApiResponse } from "@/types/api-response";
import type { IUser } from "@/types/user";

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginData {
  user: IUser;
}

export type ILoginResponse = ApiResponse<ILoginData>;

export interface IGoogleProfileData {
  name?: string;
  email?: string;
  picture?: string;
}

export type IGoogleAuthData =
  | {
      isNewUser: true;
      registrationToken: string;
      googleData: IGoogleProfileData;
    }
  | {
      isNewUser: false;
      user: IUser;
    };

export type IGoogleAuthResponse = ApiResponse<IGoogleAuthData>;

export interface IResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface IRegisterPhase3Request {
  name: string;
  email: string;
  password?: string;
  phone: string;
  state: string;
  city: string;
  designation?: string;
  photo: string;
  documentProof: string;
  documentProofBack: string;
  coordinatorCode?: string;
  attemptId: string;
  registrationToken?: string;
}

