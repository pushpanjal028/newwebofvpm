import { z } from "zod";
import { validateBody } from "@/middleware/validate";

export const sendOtpSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().min(1, "Password is required."),
  phone: z.string().trim().min(1, "Phone number is required."),
  organization: z.string().optional(),
  state: z.string().trim().min(1, "State is required."),
  city: z.string().trim().min(1, "City is required."),
  designation: z.string().trim().min(1, "Designation is required."),
  otp: z.string().trim().min(1, "OTP verification code is required."),
  photo: z.string().trim().min(1, "Profile photo is required."),
  documentProof: z.string().trim().min(1, "ID/document proof is required."),
  documentProofBack: z.string().optional(),
});

export const registerV2Schema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().optional(),
  phone: z.string().trim().min(1, "Phone number is required."),
  organization: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  designation: z.string().optional(),
  photo: z.string().trim().min(1, "Profile photo is required."),
  documentProof: z
    .string()
    .trim()
    .min(1, "ID/Document proof front side is required."),
  documentProofBack: z
    .string()
    .trim()
    .min(1, "ID/Document proof back side is required."),
  coordinatorCode: z.string().trim().optional(),
  attemptId: z
    .string()
    .trim()
    .min(1, "Registration attempt ID is required for security verification."),
  registrationToken: z.string().optional(),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, "Verification token is required."),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().min(1, "Email and password are required."),
});

export const contactSchema = z.object({
  from_name: z.string().trim().min(1, "Name is required."),
  from_email: z.string().trim().email("Valid email address is required."),
  message: z.string().trim().min(1, "Message is required."),
});

export const updateProfileSchema = z.object({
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
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password is required."),
  newPassword: z.string().min(1, "New password is required."),
});

export const forgotPasswordSendOtpSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
});

export const resetPasswordWithOtpSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
  otp: z.string().trim().min(1, "Verification OTP code is required."),
  newPassword: z.string().min(1, "New password is required."),
});

export const googleAuthSchema = z.object({
  token: z.string().trim().min(1, "Google token is required."),
});

export const authValidators = {
  sendOtp: validateBody(sendOtpSchema),
  register: validateBody(registerSchema),
  registerV2: validateBody(registerV2Schema),
  verifyEmail: validateBody(verifyEmailSchema),
  resendVerification: validateBody(resendVerificationSchema),
  login: validateBody(loginSchema),
  submitContact: validateBody(contactSchema),
  updateProfile: validateBody(updateProfileSchema),
  changePassword: validateBody(changePasswordSchema),
  forgotPasswordSendOtp: validateBody(forgotPasswordSendOtpSchema),
  resetPasswordWithOtp: validateBody(resetPasswordWithOtpSchema),
  googleAuth: validateBody(googleAuthSchema),
};
