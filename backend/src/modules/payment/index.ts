import { Router } from "express";
import { PaymentController } from "@/modules/payment/payment.controller";
import { paymentValidators } from "@/modules/payment/utils/payment.validation";

/**
 * Payment Router
 */
export class PaymentRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new PaymentController();

    this.router.post(
      "/submit",
      paymentValidators.submitReceipt,
      controller.submitPaymentReceipt,
    );
  }
}

export default new PaymentRouter().router;
