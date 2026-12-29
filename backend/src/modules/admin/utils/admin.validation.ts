import { z } from "zod";
import { validateBody, validateParams } from "@/middleware/validate";
import {
  ACCOUNT_STATUS,
  ADMIN_ROLE,
  APPROVAL_STATUS,
  CASHBACK_STATUS,
  PAYMENT_STATUS,
} from "@/modules/admin/utils/admin.enum";

export const adminResourceParamsSchema = z.object({
  id: z.string().trim().min(1, "Resource ID is required."),
});

export const updateMemberDetailsSchema = z.object({
  name: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  organization: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  designation: z.string().optional(),
  photo: z.string().optional(),
  documentProof: z.string().optional(),
  documentProofBack: z.string().optional(),
  paymentScreenshot: z.string().optional(),
  paymentReferenceId: z.string().optional(),
  paymentStatus: z
    .enum([
      PAYMENT_STATUS.PENDING,
      PAYMENT_STATUS.VERIFICATION_PENDING,
      PAYMENT_STATUS.PAID,
      PAYMENT_STATUS.REJECTED,
    ])
    .optional(),
});

export const verifyPaymentSchema = z.object({
  status: z.enum([PAYMENT_STATUS.PAID, PAYMENT_STATUS.REJECTED], {
    message: "Invalid payment status. Must be 'paid' or 'rejected'.",
  }),
  rejectionReason: z.string().optional(),
  notes: z.string().optional(),
});

export const verifyMembershipSchema = z.object({
  status: z.enum([APPROVAL_STATUS.APPROVED, APPROVAL_STATUS.REJECTED], {
    message: "Invalid approval status. Must be 'approved' or 'rejected'.",
  }),
  rejectionReason: z.string().optional(),
});

export const updateCashbackStatusSchema = z.object({
  status: z.enum([
    CASHBACK_STATUS.PENDING,
    CASHBACK_STATUS.ELIGIBLE,
    CASHBACK_STATUS.PROCESSING,
    CASHBACK_STATUS.PAID,
    CASHBACK_STATUS.REJECTED,
  ]),
  rejectionReason: z.string().optional(),
  paymentMethod: z.string().optional(),
  transactionId: z.string().optional(),
  adminNotes: z.string().optional(),
  paidAmount: z.number().optional(),
});

export const updateAccountStatusSchema = z.object({
  status: z.enum(
    [ACCOUNT_STATUS.ACTIVE, ACCOUNT_STATUS.DEACTIVATED, ACCOUNT_STATUS.BLOCKED],
    { message: "Invalid account status" },
  ),
});

export const createAdminSchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  name: z.string().trim().min(1, "Name is required."),
  role: z.enum([
    ADMIN_ROLE.ADMIN,
    ADMIN_ROLE.SUPER_ADMIN,
    ADMIN_ROLE.VERIFICATION_ADMIN,
    ADMIN_ROLE.CONTENT_ADMIN,
    ADMIN_ROLE.SUPPORT_ADMIN,
    ADMIN_ROLE.READ_ONLY_ADMIN,
  ]),
  password: z.string().min(1, "Password is required."),
});

export const updateAdminRoleSchema = z.object({
  role: z.enum([
    ADMIN_ROLE.ADMIN,
    ADMIN_ROLE.SUPER_ADMIN,
    ADMIN_ROLE.VERIFICATION_ADMIN,
    ADMIN_ROLE.CONTENT_ADMIN,
    ADMIN_ROLE.SUPPORT_ADMIN,
    ADMIN_ROLE.READ_ONLY_ADMIN,
  ]),
});

export const bulkPrintCardsSchema = z.object({
  userIds: z
    .array(z.string().trim().min(1))
    .min(1, "Invalid user IDs provided."),
});

export const adminValidators = {
  resourceParams: validateParams(adminResourceParamsSchema),
  updateMemberDetails: validateBody(updateMemberDetailsSchema),
  verifyPayment: validateBody(verifyPaymentSchema),
  verifyMembership: validateBody(verifyMembershipSchema),
  updateCashbackStatus: validateBody(updateCashbackStatusSchema),
  updateAccountStatus: validateBody(updateAccountStatusSchema),
  createAdmin: validateBody(createAdminSchema),
  updateAdminRole: validateBody(updateAdminRoleSchema),
  bulkPrintCards: validateBody(bulkPrintCardsSchema),
};
