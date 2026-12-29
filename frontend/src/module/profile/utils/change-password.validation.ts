import { z } from "zod";

import type { ChangePasswordRequest } from "@/module/profile/types";

export const changePasswordSchema = z
	.object({
		oldPassword: z.string().min(1, "Current password is required."),
		newPassword: z.string().min(6, "New password must be at least 6 characters."),
		confirmPassword: z.string().min(1, "Please confirm your new password."),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "New passwords do not match.",
		path: ["confirmPassword"],
	});

export type TChangePasswordForm = z.infer<typeof changePasswordSchema>;

export function toChangePasswordRequest(values: TChangePasswordForm): ChangePasswordRequest {
	return {
		oldPassword: values.oldPassword,
		newPassword: values.newPassword,
	};
}
