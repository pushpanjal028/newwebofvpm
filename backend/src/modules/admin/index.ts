import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { AdminController } from "@/modules/admin/admin.controller";
import { adminValidators } from "@/modules/admin/utils/admin.validation";

/**
 * Admin Router
 */
export class AdminRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new AdminController();

    this.router.use(middleware.authMiddleware, middleware.adminMiddleware);

    // Admin Management
    this.router.get("/admins", controller.getAdmins);
    this.router.post(
      "/admins",
      adminValidators.createAdmin,
      controller.createAdmin,
    );
    this.router.put(
      "/admins/:id/role",
      adminValidators.resourceParams,
      adminValidators.updateAdminRole,
      controller.updateAdminRole,
    );
    this.router.delete(
      "/admins/:id",
      adminValidators.resourceParams,
      controller.deleteAdmin,
    );

    // General Dashboard
    this.router.get("/stats", controller.getAdminStats);
    this.router.get("/analytics", controller.getAnalytics);
    this.router.get("/members", controller.getMembers);
    this.router.get("/audit-logs", controller.getAuditLogs);
    this.router.post(
      "/bulk-print",
      adminValidators.bulkPrintCards,
      controller.bulkPrintCards,
    );

    // Member Actions
    this.router.put(
      "/members/:id",
      adminValidators.resourceParams,
      adminValidators.updateMemberDetails,
      controller.updateMemberDetails,
    );
    this.router.delete(
      "/members/:id",
      adminValidators.resourceParams,
      controller.deleteMemberApplication,
    );
    this.router.post(
      "/members/:id/verify-payment",
      adminValidators.resourceParams,
      adminValidators.verifyPayment,
      controller.verifyPayment,
    );
    this.router.post(
      "/members/:id/verify-membership",
      adminValidators.resourceParams,
      adminValidators.verifyMembership,
      controller.verifyMembership,
    );

    // Cashbacks
    this.router.get("/cashbacks", controller.getCashbacks);
    this.router.put(
      "/cashbacks/:id/status",
      adminValidators.resourceParams,
      adminValidators.updateCashbackStatus,
      controller.updateCashbackStatus,
    );

    // Account Controls
    this.router.post(
      "/members/:id/reset-password",
      adminValidators.resourceParams,
      controller.resetMemberPassword,
    );
    this.router.post(
      "/members/:id/force-email-verification",
      adminValidators.resourceParams,
      controller.forceEmailVerification,
    );
    this.router.put(
      "/members/:id/account-status",
      adminValidators.resourceParams,
      adminValidators.updateAccountStatus,
      controller.updateAccountStatus,
    );
  }
}

export default new AdminRouter().router;
