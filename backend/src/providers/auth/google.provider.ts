import { OAuth2Client } from "google-auth-library";
import status from "http-status";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { AppError } from "@/helpers/app-error";
import type { RoleSyncOutcome } from "@/providers/auth/utils/auth.enum";
import type {
  IAuthProvider,
  IAuthProviderUser,
  IAuthResponse,
  IAuthRole,
  IAuthenticateWithPasswordOptions,
  ICreateUserOptions,
  IUpdateUserOptions,
  VerifiedGoogleProfile,
} from "@/providers/auth/utils/auth.types";
import { toUnsupportedAuthOperationError } from "@/providers/auth/utils/authkit.util";

export class GoogleOAuthProvider implements IAuthProvider {
  private static instance: GoogleOAuthProvider | null = null;
  private client: OAuth2Client | null = null;

  private constructor() {}

  public static getInstance(): GoogleOAuthProvider {
    if (!GoogleOAuthProvider.instance) {
      GoogleOAuthProvider.instance = new GoogleOAuthProvider();
    }
    return GoogleOAuthProvider.instance;
  }

  private getClient(): OAuth2Client {
    if (!this.client) {
      this.client = new OAuth2Client(envConfig.GOOGLE_CLIENT_ID);
    }
    return this.client;
  }

  public async verifyGoogleIdToken(
    idToken: string,
  ): Promise<VerifiedGoogleProfile> {
    if (!idToken) {
      throw new AppError(
        "Google token is required",
        status.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const ticket = await this.getClient().verifyIdToken({
      idToken,
      audience: envConfig.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      throw new AppError(
        "Invalid Google token",
        status.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      emailVerified: payload.email_verified,
    };
  }

  public async createUser(
    _options: ICreateUserOptions,
  ): Promise<IAuthProviderUser> {
    throw toUnsupportedAuthOperationError("createUser");
  }

  public async updateUser(
    _options: IUpdateUserOptions,
  ): Promise<IAuthProviderUser> {
    throw toUnsupportedAuthOperationError("updateUser");
  }

  public async deleteUser(_userId: string): Promise<void> {
    throw toUnsupportedAuthOperationError("deleteUser");
  }

  public async findUsersByEmail(_email: string): Promise<IAuthProviderUser[]> {
    throw toUnsupportedAuthOperationError("findUsersByEmail");
  }

  public async upsertRole(_role: IAuthRole): Promise<RoleSyncOutcome> {
    throw toUnsupportedAuthOperationError("upsertRole");
  }

  public async authenticateWithPassword(
    _options: IAuthenticateWithPasswordOptions,
  ): Promise<IAuthResponse> {
    throw toUnsupportedAuthOperationError("authenticateWithPassword");
  }
}
