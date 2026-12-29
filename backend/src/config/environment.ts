import { envConfig } from "@/config/env";
import { SERVER_ENV } from "@/enums/common.enum";

export const isDevEnvironment = (): boolean =>
  envConfig.NODE_ENV === SERVER_ENV.DEVELOPMENT;

export const isStaging = (): boolean =>
  envConfig.NODE_ENV === SERVER_ENV.STAGING;

export const isProduction = (): boolean =>
  envConfig.NODE_ENV === SERVER_ENV.PRODUCTION;

export const isTestEnvironment = (): boolean =>
  envConfig.NODE_ENV === SERVER_ENV.TEST;
