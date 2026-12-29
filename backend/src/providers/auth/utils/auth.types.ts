import type { RoleSyncOutcome } from "@/providers/auth/utils/auth.enum";

export interface VerifiedGoogleProfile {
  googleId: string;
  email?: string;
  name?: string;
  picture?: string;
  emailVerified?: boolean;
}

export interface IAuthProviderUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  emailVerified: boolean;
  metadata?: Record<string, string>;
}

export interface ICreateUserOptions {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  emailVerified?: boolean;
  externalId?: string;
}

export interface IUpdateUserOptions {
  userId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  emailVerified?: boolean;
  password?: string;
  externalId?: string;
}

export interface IAuthRole {
  slug: string;
  name: string;
  description?: string;
}

export interface IAuthenticateWithPasswordOptions {
  email: string;
  password?: string;
}

export interface IAuthResponse {
  user: IAuthProviderUser;
  token: string;
}

export interface IAuthProvider {
  createUser(options: ICreateUserOptions): Promise<IAuthProviderUser>;
  updateUser(options: IUpdateUserOptions): Promise<IAuthProviderUser>;
  deleteUser(userId: string): Promise<void>;
  findUsersByEmail(email: string): Promise<IAuthProviderUser[]>;
  upsertRole(role: IAuthRole): Promise<RoleSyncOutcome>;
  authenticateWithPassword(
    options: IAuthenticateWithPasswordOptions,
  ): Promise<IAuthResponse>;
  verifyGoogleIdToken(idToken: string): Promise<VerifiedGoogleProfile>;
}
