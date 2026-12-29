import express from "express";
import {
  getPaymentDetails,
  updatePaymentDetails,
} from "@/modules/paymentDetails/paymentDetails.controller";
import auth from "@/middlewares/auth";
import upload from "@/middlewares/upload";

const router = express.Router();

router.get("/", auth, getPaymentDetails);

// Allow updating Payment Details (JSON with S3 keys)
router.put(
  "/",
  auth,
  updatePaymentDetails
);

export default router;
