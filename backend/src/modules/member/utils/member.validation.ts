import { z } from "zod";
import { validateParams } from "@/middleware/validate";

export const verifyMembershipParamsSchema = z.object({
  membershipId: z.string().trim().min(1, "Membership ID is required."),
});

export const memberStatusParamsSchema = z.object({
  emailOrPhone: z.string().trim().min(1, "Email or phone is required."),
});

export const memberValidators = {
  verifyMembershipParams: validateParams(verifyMembershipParamsSchema),
  memberStatusParams: validateParams(memberStatusParamsSchema),
};
