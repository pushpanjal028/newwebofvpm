import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express, { type Application } from "express";
import { envConfig } from "@/config/env";
import { globalErrorHandler } from "@/middleware/error-handler";
import adminRouter from "@/modules/admin/index.js";
import authRouter from "@/modules/auth/index.js";
import galleryRouter from "@/modules/gallery/index.js";
import memberRouter from "@/modules/member/index.js";
import paymentRouter from "@/modules/payment/index.js";
import paymentDetailsRouter from "@/modules/paymentDetails/paymentDetails.routes.js";
import uploadRouter from "@/modules/upload/index.js";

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

// Mount routes
app.use("/api/auth", authRouter);
app.use("/api/auth/payment", paymentRouter);
app.use("/api/admin", adminRouter);
app.use("/api/members", memberRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/gallery", galleryRouter);
app.use("/api/payment-details", paymentDetailsRouter);

// Global error handler
app.use(globalErrorHandler);

export default app;
