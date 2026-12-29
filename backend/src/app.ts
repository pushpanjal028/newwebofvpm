import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express, { type Application } from "express";
import { envConfig } from "@/config/env";
import { middleware } from "@/middleware/auth";
import { globalErrorHandler } from "@/middleware/error-handler";
import { AdminRouter } from "@/modules/admin/index";
import { AuthRouter } from "@/modules/auth/index";
import { GalleryRouter } from "@/modules/gallery/index";
import { MemberRouter } from "@/modules/member/index";
import { PaymentRouter } from "@/modules/payment/index";
import { PaymentDetailsRouter } from "@/modules/payment-details/index";
import { UploadRouter } from "@/modules/upload/index";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: Application = express();

// Restrict CORS to known frontend domains, supporting multiple development ports
const allowedOrigins = [
  envConfig.FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());

// Serve uploads directory statically (pointing to root uploads/)
app.use("/uploads", express.static(path.join(__dirname, "../../uploads")));

// Decode JWT once for all /api routes when a token is present
app.use("/api", middleware.jwtDecoder);

// Mount routes
app.use("/api/auth", new AuthRouter().router);
app.use("/api/auth/payment", new PaymentRouter().router);
app.use("/api/admin", new AdminRouter().router);
app.use("/api/members", new MemberRouter().router);
app.use("/api/uploads", new UploadRouter().router);
app.use("/api/gallery", new GalleryRouter().router);
app.use("/api/payment-details", new PaymentDetailsRouter().router);

// Global error handler
app.use(globalErrorHandler);

export default app;
