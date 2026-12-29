import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { UploadController } from "@/modules/upload/upload.controller";
import { uploadValidators } from "@/modules/upload/utils/upload.validation";

/**
 * Upload Router
 */
export class UploadRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new UploadController();

    this.router.post("/init-registration", controller.initRegistration);
    this.router.post("/init-payment", controller.initPayment);

    this.router.post(
      "/presigned-url",
      uploadValidators.presignedUrl,
      controller.generatePresignedUrl,
    );

    this.router.post(
      "/cleanup",
      uploadValidators.cleanupRegistration,
      controller.cleanupRegistration,
    );

    this.router.post(
      "/cleanup-payment",
      uploadValidators.cleanupPayment,
      controller.cleanupPayment,
    );

    this.router.get(
      "/document-url",
      middleware.authMiddleware,
      uploadValidators.documentUrlQuery,
      controller.getDocumentUrl,
    );

    this.router.get(/^\/view\/(.+)$/, controller.viewFile);
  }
}

export default new UploadRouter().router;
