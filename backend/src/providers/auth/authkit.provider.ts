import {
  NotFoundException,
  WorkOS,
  type User as TAuthUser,
} from "@workos-inc/node";
import status from "http-status";
import { envConfig } from "@/config/env";
import { User } from "@/db/models/user";
import { SERVER_ENV } from "@/enums";
import { AppError } from "@/helpers/app-error";
import { AUTH_PROVIDER_MESSAGES } from "@/providers/auth/utils/auth.constant";
import {
  ROLE_SYNC_OUTCOME,
  type RoleSyncOutcome,
} from "@/providers/auth/utils/auth.enum";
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
import {
  toAuthError,
  toUnsupportedAuthOperationError,
} from "@/providers/auth/utils/authkit.util";

export class AuthKitProvider implements IAuthProvider {
  private static instance: AuthKitProvider | null = null;
  private workos: WorkOS | null = null;
  private changeStreamStarted = false;

  private constructor() {
    this.listenForChangeStream();
  }

  public static getInstance(): AuthKitProvider {
    if (!AuthKitProvider.instance) {
      AuthKitProvider.instance = new AuthKitProvider();
    }
    return AuthKitProvider.instance;
  }

  public getWorkosClient(): WorkOS {
    if (!this.workos) {
      if (!envConfig.WORKOS_API_KEY || !envConfig.WORKOS_CLIENT_ID) {
        throw new AppError(
          AUTH_PROVIDER_MESSAGES.WORKOS_NOT_CONFIGURED,
          status.INTERNAL_SERVER_ERROR,
        );
      }

      this.workos = new WorkOS(envConfig.WORKOS_API_KEY, {
        clientId: envConfig.WORKOS_CLIENT_ID,
      });
    }

    return this.workos;
  }

  public async verifyWebhookEvent(payload: unknown, sigHeader: string) {
    try {
      return await this.getWorkosClient().webhooks.constructEvent({
        payload: payload as Record<string, unknown>,
        sigHeader,
        secret: envConfig.WORKOS_WEBHOOK_SECRET ?? "",
      });
    } catch (error) {
      throw new AppError(
        AUTH_PROVIDER_MESSAGES.WEBHOOK_SIGNATURE_INVALID,
        status.BAD_REQUEST,
        { cause: error },
      );
    }
  }

  public async createUser(
    options: ICreateUserOptions,
  ): Promise<IAuthProviderUser> {
    try {
      const user = await this.getWorkosClient().userManagement.createUser({
        email: options.email,
        password: options.password,
        firstName: options.firstName,
        lastName: options.lastName,
        emailVerified: options.emailVerified ?? true,
        externalId: options.externalId,
      });

      return this.mapUser(user);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  public async updateUser(
    options: IUpdateUserOptions,
  ): Promise<IAuthProviderUser> {
    try {
      const { userId, ...rest } = options;
      const updatedData = Object.fromEntries(
        Object.entries(rest).filter(([, value]) => value !== undefined),
      );

      const user = await this.getWorkosClient().userManagement.updateUser({
        userId,
        ...updatedData,
      });

      return this.mapUser(user);
    } catch (error) {
      throw toAuthError(error);
    }
  }

  public async deleteUser(userId: string): Promise<void> {
    await this.getWorkosClient().userManagement.deleteUser(userId);
  }

  public async findUsersByEmail(email: string): Promise<IAuthProviderUser[]> {
    const { data } = await this.getWorkosClient().userManagement.listUsers({
      email,
    });

    return data.map((user) => this.mapUser(user));
  }

  // Updates the role when it already exists, creates it when it does not.
  public async upsertRole(role: IAuthRole): Promise<RoleSyncOutcome> {
    const client = this.getWorkosClient();

    try {
      await client.authorization.getEnvironmentRole(role.slug);
      await client.authorization.updateEnvironmentRole(role.slug, {
        name: role.name,
        description: role.description,
      });

      return ROLE_SYNC_OUTCOME.UPDATED;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        throw error;
      }

      await client.authorization.createEnvironmentRole({
        slug: role.slug,
        name: role.name,
        description: role.description,
      });

      return ROLE_SYNC_OUTCOME.CREATED;
    }
  }

  public async authenticateWithPassword(
    options: IAuthenticateWithPasswordOptions,
  ): Promise<IAuthResponse> {
    try {
      const { user, accessToken } =
        await this.getWorkosClient().userManagement.authenticateWithPassword({
          email: options.email,
          password: options.password ?? "",
          clientId: envConfig.WORKOS_CLIENT_ID ?? "",
        });

      return {
        user: this.mapUser(user),
        token: accessToken,
      };
    } catch (error) {
      throw toAuthError(error);
    }
  }

  public async verifyGoogleIdToken(
    _idToken: string,
  ): Promise<VerifiedGoogleProfile> {
    throw toUnsupportedAuthOperationError("verifyGoogleIdToken");
  }

  private mapUser(data: TAuthUser): IAuthProviderUser {
    return {
      id: data.id,
      email: data.email,
      firstName: data.firstName || null,
      lastName: data.lastName || null,
      emailVerified: data.emailVerified,
      metadata: data.metadata,
    };
  }

  private listenForChangeStream(): void {
    if (
      this.changeStreamStarted ||
      envConfig.NODE_ENV === SERVER_ENV.DEVELOPMENT ||
      envConfig.NODE_ENV === SERVER_ENV.TEST ||
      !envConfig.WORKOS_API_KEY ||
      !envConfig.WORKOS_CLIENT_ID
    ) {
      return;
    }

    this.changeStreamStarted = true;
    const changeStream = User.watch();

    // Change streams require a replica set (e.g. MongoDB Atlas). On a
    // standalone local MongoDB, skip the user -> WorkOS sync instead of crashing.
    changeStream.on("error", (error) => {
      console.warn(
        "User to WorkOS sync disabled: change streams require a replica set",
        error,
      );
      changeStream.close().catch(() => {});
    });

    changeStream.on("change", async (change) => {
      try {
        if (change.operationType === "delete") {
          const deletedUserId = change.documentKey._id;

          await this.getWorkosClient()
            .userManagement.getUserByExternalId(deletedUserId.toString())
            .then(async (user) => {
              if (user) {
                await this.getWorkosClient().userManagement.deleteUser(user.id);
              }
            })
            .catch(() => {});
        }

        if (change.operationType === "update") {
          const updatedFields = change.updateDescription?.updatedFields as
            Record<string, unknown> | undefined;
          const userId = change.documentKey._id;
          const keys = Object.keys(updatedFields || {});

          if (keys.includes("name") || keys.includes("email")) {
            const user = await User.findById(userId).select(
              "externalUserId name email",
            );

            if (user?.externalUserId) {
              const nameValue =
                typeof updatedFields?.name === "string"
                  ? updatedFields.name
                  : user.name;
              const [firstName, ...lastParts] = nameValue.trim().split(/\s+/);
              const lastName = lastParts.join(" ");

              await this.getWorkosClient().userManagement.updateUser({
                userId: user.externalUserId,
                ...(firstName ? { firstName } : {}),
                ...(lastName ? { lastName } : {}),
                email:
                  typeof updatedFields?.email === "string"
                    ? updatedFields.email
                    : user.email,
                emailVerified: true,
              });
            }
          }
        }
      } catch (error) {
        console.error("WorkOS user sync error:", error);
      }
    });
  }
}

export const verifyWebhookEvent = (payload: unknown, sigHeader: string) =>
  AuthKitProvider.getInstance().verifyWebhookEvent(payload, sigHeader);
