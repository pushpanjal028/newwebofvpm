import { submitPaymentReceiptService } from "@/modules/payment/payment.service";

export const submitPaymentReceipt = async (req, res) => {
  try {
    const { emailOrPhone, transactionId, paymentScreenshot, paymentAttemptId } = req.body;
    const result = await submitPaymentReceiptService(emailOrPhone, transactionId, paymentScreenshot, paymentAttemptId);
    res.json(result);
  } catch (err) {
    console.error("❌ Payment submit controller error:", err);
    res.status(500).json({ message: err.message });
  }
};
