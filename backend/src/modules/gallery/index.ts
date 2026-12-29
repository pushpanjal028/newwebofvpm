import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { GalleryController } from "@/modules/gallery/gallery.controller";
import { galleryValidators } from "@/modules/gallery/utils/gallery.validation";

/**
 * Gallery Router
 */
export class GalleryRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new GalleryController();

    // Public: Fetch all gallery photos
    this.router.get("/", controller.getPublicPhotos);

    // Admin: Create/Upload new gallery photo
    this.router.post(
      "/",
      middleware.authMiddleware,
      middleware.adminMiddleware,
      galleryValidators.createPhoto,
      controller.createPhoto,
    );

    // Admin: Delete gallery photo
    this.router.delete(
      "/:id",
      middleware.authMiddleware,
      middleware.adminMiddleware,
      controller.deletePhoto,
    );
  }
}

export default new GalleryRouter().router;
