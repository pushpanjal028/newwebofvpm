import { ACCOUNT_STATUS, type AccountStatus } from "@/enums/common.enum";

export const DISABLED_STATUSES: readonly AccountStatus[] = [
  ACCOUNT_STATUS.DEACTIVATED,
  ACCOUNT_STATUS.BLOCKED,
] as const;
