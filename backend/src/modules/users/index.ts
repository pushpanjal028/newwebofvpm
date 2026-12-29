import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { authValidators } from "@/modules/auth/utils/auth.validation";
import { UsersController } from "@/modules/users/users.controller";

/**
 * Authenticated User Profile & Account Router
 */
export class UserRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new UsersController();

    this.router.use(middleware.authMiddleware);

    this.router.get("/me", controller.me);
    this.router.get("/profile", controller.getProfile);
    this.router.put(
      "/profile",
      authValidators.updateProfile,
      controller.updateProfile,
    );
    this.router.delete("/profile", controller.deleteProfile);
    this.router.post(
      "/change-password",
      authValidators.changePassword,
      controller.changePassword,
    );
  }
}

export default new UserRouter().router;
