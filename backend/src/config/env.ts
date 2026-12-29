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
  DB_PATH: z.string().min(1).optional(),
  MONGO_URI: z.string().min(1).optional(),

  // Active Provider Selectors
  AUTH_PROVIDER: z.enum(["google", "workos"]).default("google"),
  EMAIL_PROVIDER: z.enum(["nodemailer", "aws"]).default("nodemailer"),
  FILE_STORAGE_PROVIDER: z.enum(["s3"]).default("s3"),
  PDF_PROVIDER: z.enum(["puppeteer"]).default("puppeteer"),
  PUPPETEER_EXECUTABLE_PATH: z.string().optional(),
  TRANSLATION_PROVIDER: z.enum(["google"]).default("google"),

  // Auth & Security
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  COOKIE_DOMAIN_NAME: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  WORKOS_API_KEY: z.string().optional(),
  WORKOS_CLIENT_ID: z.string().optional(),
  WORKOS_WEBHOOK_SECRET: z.string().optional(),

  // URLs
  FRONTEND_URL: z.string().optional(),
  API_URL: z.string().optional(),

  // Admin bootstrap
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),

  // SMTP / Email (Nodemailer & AWS SES)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  FROM_EMAIL: z.string().optional(),
  SES_SENDER_EMAIL: z.string().optional(),
  SES_TEST_EMAIL: z.string().optional(),

  // AWS (S3 & SES)
  AWS_REGION: z.string().default("ap-south-1"),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_USER_KEY: z.string().optional(),
  AWS_USER_SECRET: z.string().optional(),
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

const { MONGO_URI, ...envData } = parsed.data;
const dbPath = envData.DB_PATH ?? MONGO_URI;

if (!dbPath) {
  throw new Error("Missing database URI: set DB_PATH");
}

export const envConfig = {
  ...envData,
  DB_PATH: dbPath,
} as const;

export default envConfig;
