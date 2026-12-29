import { accountHelper } from "@/modules/auth/helpers/account.helper";
import { loginHelper } from "@/modules/auth/helpers/login.helper";
import { onboardingHelper } from "@/modules/auth/helpers/onboarding.helper";
import { passwordHelper } from "@/modules/auth/helpers/password.helper";
import { sessionHelper } from "@/modules/auth/helpers/session.helper";

/**
 * Auth module front-door helper.
 * Controllers must import only `authHelper` from `helpers/auth.helper`.
 */
export const authHelper = {
  // Login, OAuth & Session
  login: loginHelper.loginWithPassword.bind(loginHelper),
  googleAuth: loginHelper.authenticateWithGoogle.bind(loginHelper),
  refreshSession: sessionHelper.refreshSession.bind(sessionHelper),
  logoutSession: sessionHelper.logoutSession.bind(sessionHelper),

  // Registration & Email Verification
  sendOtp: onboardingHelper.sendRegistrationOtp.bind(onboardingHelper),
  registerUser: onboardingHelper.registerWithOtp.bind(onboardingHelper),
  registerPhase3: onboardingHelper.registerPhase3.bind(onboardingHelper),
  verifyEmailToken: onboardingHelper.verifyEmailToken.bind(onboardingHelper),
  resendVerificationEmail:
    onboardingHelper.resendVerificationEmail.bind(onboardingHelper),

  // Password Management
  changePassword: passwordHelper.changePassword.bind(passwordHelper),
  forgotPasswordSendOtp:
    passwordHelper.sendForgotPasswordOtp.bind(passwordHelper),
  resetPasswordWithOtp:
    passwordHelper.resetPasswordWithOtp.bind(passwordHelper),

  // Account & Contact
  getCurrentProfile: accountHelper.getCurrentProfile.bind(accountHelper),
  updateProfile: accountHelper.updateProfile.bind(accountHelper),
  deleteProfile: accountHelper.deleteProfile.bind(accountHelper),
  submitContactForm: accountHelper.submitContactForm.bind(accountHelper),
};
