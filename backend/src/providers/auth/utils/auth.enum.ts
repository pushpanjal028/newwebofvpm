export const AUTH_PROVIDER_TYPE = {
  GOOGLE: "google",
  WORKOS: "workos",
} as const;

export type AuthProviderType =
  (typeof AUTH_PROVIDER_TYPE)[keyof typeof AUTH_PROVIDER_TYPE];

export const ROLE_SYNC_OUTCOME = {
  CREATED: "created",
  UPDATED: "updated",
} as const;

export type RoleSyncOutcome =
  (typeof ROLE_SYNC_OUTCOME)[keyof typeof ROLE_SYNC_OUTCOME];
