import { Router } from "express";
import { middleware } from "@/middleware/auth";
import { PaymentDetailsController } from "@/modules/payment-details/payment-details.controller";
import { paymentDetailsValidators } from "@/modules/payment-details/utils/payment-details.validation";

/**
 * PaymentDetails Router
 */
export class PaymentDetailsRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new PaymentDetailsController();

    this.router.get(
      "/",
      middleware.authMiddleware,
      controller.getPaymentDetails,
    );

    this.router.put(
      "/",
      middleware.authMiddleware,
      paymentDetailsValidators.updatePaymentDetails,
      controller.updatePaymentDetails,
    );
  }
}

export default new PaymentDetailsRouter().router;
