import express from "express";
import { submitPaymentReceipt } from "@/modules/payment/payment.controller";
import upload from "@/middlewares/upload";

const router = express.Router();

router.post("/submit", submitPaymentReceipt);

export default router;
