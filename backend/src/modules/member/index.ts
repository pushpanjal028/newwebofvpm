import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { MemberController } from "@/modules/member/member.controller";
import { memberValidators } from "@/modules/member/utils/member.validation";

/**
 * Member Router
 */
export class MemberRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new MemberController();

    this.router.get(
      "/coordinator",
      middleware.authMiddleware,
      controller.getCoordinatorDashboard,
    );

    this.router.get("/", controller.getPublicMembers);

    this.router.get(
      "/verify/:membershipId",
      memberValidators.verifyMembershipParams,
      controller.verifyMembershipId,
    );

    this.router.get(
      "/status/:emailOrPhone",
      memberValidators.memberStatusParams,
      controller.getMemberStatus,
    );
  }
}

export default new MemberRouter().router;
