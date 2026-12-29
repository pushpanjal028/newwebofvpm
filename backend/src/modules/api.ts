import { Router } from "express";
import { Middleware } from "@/middleware/auth";
import { AdminRouter } from "@/modules/admin/index";
import { AuthRouter } from "@/modules/auth/index";
import { GalleryRouter } from "@/modules/gallery/index";
import { MemberRouter } from "@/modules/member/index";
import { PaymentRouter } from "@/modules/payment/index";
import { PaymentDetailsRouter } from "@/modules/payment-details/index";
import { UploadRouter } from "@/modules/upload/index";
import { UserRouter } from "@/modules/users/index";

const middleware = new Middleware();

export const api = Router();

// Decode JWT once for all /api routes when a token is present
api.use(middleware.jwtDecoder);

// Payment receipt submission sits under /auth/payment; mount before /auth
api.use("/auth/payment", new PaymentRouter().router);
api.use("/auth", new AuthRouter().router);
api.use("/user", new UserRouter().router);
api.use("/admin", new AdminRouter().router);
api.use("/members", new MemberRouter().router);
api.use("/uploads", new UploadRouter().router);
api.use("/gallery", new GalleryRouter().router);
api.use("/payment-details", new PaymentDetailsRouter().router);
