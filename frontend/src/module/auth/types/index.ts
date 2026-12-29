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
