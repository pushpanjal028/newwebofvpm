import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";
import { SERVER_ENV } from "@/enums/common.enum";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const envSchema = z.object({
  NODE_ENV: z
    .enum([
      SERVER_ENV.DEVELOPMENT,
      SERVER_ENV.PRODUCTION,
      SERVER_ENV.STAGING,
      SERVER_ENV.TEST,
    ])
    .default(SERVER_ENV.DEVELOPMENT),
  PORT: z.coerce.number().int().positive().default(5000),

  // Database
  MONGO_URI: z.string().min(1).optional(),
  MONGO_URI_TEST: z.string().min(1).optional(),

  // Auth & Security
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  GOOGLE_CLIENT_ID: z.string().optional(),

  // URLs
  FRONTEND_URL: z.string().optional(),
  API_URL: z.string().optional(),

  // Admin bootstrap
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),

  // SMTP / Email
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  FROM_EMAIL: z.string().optional(),

  // AWS S3
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_BUCKET_NAME: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment configuration:",
    parsed.error.flatten().fieldErrors,
  );
  throw new Error("Environment variable validation failed");
}

const envData = parsed.data;
const dbUri =
  envData.NODE_ENV === SERVER_ENV.TEST
    ? (envData.MONGO_URI_TEST ?? envData.MONGO_URI)
    : envData.MONGO_URI;

if (!dbUri) {
  throw new Error(
    "Missing database URI: set MONGO_URI (or MONGO_URI_TEST when NODE_ENV=test)",
  );
}

export const envConfig = {
  ...envData,
  DB_URI: dbUri,
} as const;
