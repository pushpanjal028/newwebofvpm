import { envConfig } from "@/config/env";
import { AuthKitProvider } from "@/providers/auth/authkit.provider";
import { GoogleOAuthProvider } from "@/providers/auth/google.provider";
import {
  AUTH_PROVIDER_TYPE,
  type AuthProviderType,
} from "@/providers/auth/utils/auth.enum";
import type {
  IAuthProvider,
  IAuthRole,
  IAuthenticateWithPasswordOptions,
  ICreateUserOptions,
  IUpdateUserOptions,
} from "@/providers/auth/utils/auth.types";

export type {
  IAuthProvider,
  IAuthProviderUser,
  IAuthResponse,
  IAuthRole,
  IAuthenticateWithPasswordOptions,
  ICreateUserOptions,
  IUpdateUserOptions,
  VerifiedGoogleProfile,
} from "@/providers/auth/utils/auth.types";
export {
  AUTH_PROVIDER_TYPE,
  ROLE_SYNC_OUTCOME,
  type AuthProviderType,
  type RoleSyncOutcome,
} from "@/providers/auth/utils/auth.enum";

/**
 * AuthService - Business logic facade over the active Auth provider,
 * enabling switching between Google OAuth and WorkOS AuthKit cleanly.
 */
export class AuthService {
  private readonly authProvider: IAuthProvider;

  constructor(providerType: AuthProviderType = envConfig.AUTH_PROVIDER) {
    this.authProvider = createAuthProvider(providerType);
  }

  public createUser(options: ICreateUserOptions) {
    return this.authProvider.createUser(options);
  }

  public updateUser(options: IUpdateUserOptions) {
    return this.authProvider.updateUser(options);
  }

  public deleteUser(userId: string) {
    return this.authProvider.deleteUser(userId);
  }

  public findUsersByEmail(email: string) {
    return this.authProvider.findUsersByEmail(email);
  }

  public upsertRole(role: IAuthRole) {
    return this.authProvider.upsertRole(role);
  }

  public authenticateWithPassword(options: IAuthenticateWithPasswordOptions) {
    return this.authProvider.authenticateWithPassword(options);
  }

  public verifyGoogleIdToken(idToken: string) {
    return this.authProvider.verifyGoogleIdToken(idToken);
  }
}

function createAuthProvider(providerType: AuthProviderType): IAuthProvider {
  switch (providerType) {
    case AUTH_PROVIDER_TYPE.GOOGLE:
      return GoogleOAuthProvider.getInstance();
    case AUTH_PROVIDER_TYPE.WORKOS:
      return AuthKitProvider.getInstance();
    default:
      throw new Error(`Invalid auth provider type: ${String(providerType)}`);
  }
}

export const authService = new AuthService();
export const oauthProvider = authService;
