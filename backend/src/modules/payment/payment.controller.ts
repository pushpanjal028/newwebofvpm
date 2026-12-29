import httpStatus from "http-status";
import { SuccessResponse } from "@/helpers/api-response";
import { paymentHelper } from "@/modules/payment/helpers/payment.helper";
import { PAYMENT_RESPONSE_MESSAGES } from "@/modules/payment/utils/payment.constant";
import { toPaymentReceiptDTO } from "@/modules/payment/utils/payment.dto";
import type { TPaymentController } from "@/modules/payment/utils/payment.types";

export class PaymentController {
  public submitPaymentReceipt: TPaymentController["submitPaymentReceipt"] =
    async (req, res) => {
      const user = await paymentHelper.submitReceipt(req.body);

      return SuccessResponse(res, httpStatus.OK, {
        message: PAYMENT_RESPONSE_MESSAGES.RECEIPT_SUBMITTED,
        data: toPaymentReceiptDTO(user),
      });
    };
}
