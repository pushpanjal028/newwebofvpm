import { Router } from "express";
import rateLimit from "express-rate-limit";
import { middleware } from "@/middleware/auth";
import { AuthController } from "@/modules/auth/auth.controller";
import {
  AUTH_CONFIG,
  AUTH_RESPONSE_MESSAGES,
} from "@/modules/auth/utils/auth.constant";
import { authValidators } from "@/modules/auth/utils/auth.validation";

const registerLimiter = rateLimit({
  windowMs: AUTH_CONFIG.RATE_LIMITS.REGISTER.windowMs,
  max: AUTH_CONFIG.RATE_LIMITS.REGISTER.max,
  message: { message: AUTH_RESPONSE_MESSAGES.TOO_MANY_REGISTRATIONS },
});

const otpLimiter = rateLimit({
  windowMs: AUTH_CONFIG.RATE_LIMITS.OTP.windowMs,
  max: AUTH_CONFIG.RATE_LIMITS.OTP.max,
  message: { message: AUTH_RESPONSE_MESSAGES.TOO_MANY_VERIFICATIONS },
});

const loginLimiter = rateLimit({
  windowMs: AUTH_CONFIG.RATE_LIMITS.LOGIN.windowMs,
  max: AUTH_CONFIG.RATE_LIMITS.LOGIN.max,
  message: { message: AUTH_RESPONSE_MESSAGES.TOO_MANY_LOGINS },
});

const contactLimiter = rateLimit({
  windowMs: AUTH_CONFIG.RATE_LIMITS.CONTACT.windowMs,
  max: AUTH_CONFIG.RATE_LIMITS.CONTACT.max,
  message: { message: AUTH_RESPONSE_MESSAGES.TOO_MANY_CONTACTS },
});

/**
 * Auth Router
 */
export class AuthRouter {
  public readonly router: Router;

  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    const controller = new AuthController();

    this.router.post(
      "/send-otp",
      otpLimiter,
      authValidators.sendOtp,
      controller.sendOtp,
    );

    this.router.post(
      "/register",
      registerLimiter,
      authValidators.register,
      controller.registerUser,
    );

    this.router.post(
      "/register-v2",
      registerLimiter,
      authValidators.registerV2,
      controller.registerPhase3,
    );

    this.router.post(
      "/verify-email",
      authValidators.verifyEmail,
      controller.verifyEmailToken,
    );

    this.router.post(
      "/resend-verification",
      otpLimiter,
      authValidators.resendVerification,
      controller.resendVerificationEmail,
    );

    this.router.post(
      "/login",
      loginLimiter,
      authValidators.login,
      controller.login,
    );

    this.router.post(
      "/contact",
      contactLimiter,
      authValidators.submitContact,
      controller.submitContactForm,
    );

    this.router.post(
      "/forgot-password/send-otp",
      otpLimiter,
      authValidators.forgotPasswordSendOtp,
      controller.forgotPasswordSendOtp,
    );

    this.router.post(
      "/forgot-password/reset",
      loginLimiter,
      authValidators.resetPasswordWithOtp,
      controller.resetPasswordWithOtp,
    );

    this.router.post(
      "/google",
      authValidators.googleAuth,
      controller.googleAuth,
    );

    this.router.post("/refresh-token", controller.refreshToken);

    this.router.post("/logout", controller.logout);

    // Protected routes
    this.router.get(
      "/me",
      middleware.authMiddleware,
      controller.getCurrentProfile,
    );

    this.router.put(
      "/profile",
      middleware.authMiddleware,
      authValidators.updateProfile,
      controller.updateProfile,
    );

    this.router.delete(
      "/profile",
      middleware.authMiddleware,
      controller.deleteProfile,
    );

    this.router.post(
      "/change-password",
      middleware.authMiddleware,
      authValidators.changePassword,
      controller.changePassword,
    );
  }
}

export default new AuthRouter().router;
