import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application } from "express";
import httpStatus from "http-status";
import { corsOptions } from "@/config/cors";
import { ERROR_CODES } from "@/constants/error-codes";
import { AppError } from "@/helpers/app-error";
import { globalErrorHandler } from "@/middleware/error-handler";
import { api } from "@/modules/api";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createApp = (): Application => {
  const app = express();

  // ===========================================================================
  // Middlewares
  // ===========================================================================

  app.set("trust proxy", 1);

  app.use(cors(corsOptions));

  app.use(cookieParser());

  app.use(express.json());

  /* Express 5 leaves req.body as undefined when a request carries no body;
     default it to an object so handlers can read req.body without guarding. */
  app.use((req, _res, next) => {
    if (req.body === undefined) {
      req.body = {};
    }
    next();
  });

  // Serve uploads directory statically (pointing to root uploads/)
  app.use("/uploads", express.static(path.join(__dirname, "../../uploads")));

  app.use("/api", api);

  // Error handling routes
  app.use(() => {
    throw new AppError(
      "Route Not Found",
      httpStatus.NOT_FOUND,
      ERROR_CODES.NOT_FOUND,
    );
  });

  app.use(globalErrorHandler);

  return app;
};
