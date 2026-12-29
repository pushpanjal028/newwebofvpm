import express from "express";
import auth from "@/middlewares/auth";
import {
  getPublicMembers,
  verifyMembershipId,
  getMemberStatus,
  getCoordinatorDashboard,
} from "@/modules/member/member.controller";

const router = express.Router();

router.get("/coordinator", auth, getCoordinatorDashboard);
router.get("/", getPublicMembers);
router.get("/verify/:membershipId", verifyMembershipId);
router.get("/status/:emailOrPhone", getMemberStatus);

export default router;
