import {
  sendOtpService,
  registerUserService,
  loginUserService,
  submitContactFormService,
  getCurrentProfileService,
  updateProfileService,
  changePasswordService,
  deleteProfileService,
  forgotPasswordSendOtpService,
  resetPasswordWithOtpService,
  registerPhase3Service,
  verifyEmailTokenService,
  resendVerificationEmailService,
  googleAuthService,
} from "@/modules/auth/auth.service";

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }
    const result = await sendOtpService(email);
    res.json(result);
  } catch (err) {
    console.error("❌ Send OTP controller error:", err);
    res.status(500).json({ message: err.message });
  }
};
//areyyy ayyyyr
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, organization, state, city, designation, otp, photo, documentProof, documentProofBack } = req.body;
    const result = await registerUserService({
      name,
      email,
      password,
      phone,
      organization,
      state,
      city,
      designation,
      otp,
      photo,
      documentProof,
      documentProofBack,
    });
    res.json(result);
  } catch (err) {
    console.error("❌ Register controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginUserService(email, password);
    res.json(result);
  } catch (err) {
    console.error("❌ Login controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const submitContactForm = async (req, res) => {
  try {
    const { from_name, from_email, message } = req.body;
    const result = await submitContactFormService({ from_name, from_email, message });
    res.json(result);
  } catch (err) {
    console.error("❌ Contact controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const getCurrentProfile = async (req, res) => {
  try {
    const result = await getCurrentProfileService(req.user._id);
    res.json(result);
  } catch (err) {
    console.error("❌ Get profile controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, organization, state, city, designation, photo, documentProof, documentProofBack, paymentScreenshot, paymentReferenceId } = req.body;
    const result = await updateProfileService(req.user._id, {
      name,
      phone,
      organization,
      state,
      city,
      designation,
      photo,
      documentProof,
      documentProofBack,
      paymentScreenshot,
      paymentReferenceId,
    });
    res.json(result);
  } catch (err) {
    console.error("❌ Profile update controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const result = await changePasswordService(req.user._id, oldPassword, newPassword);
    res.json(result);
  } catch (err) {
    console.error("❌ Password change controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const deleteProfile = async (req, res) => {
  try {
    const result = await deleteProfileService(req.user._id);
    res.json(result);
  } catch (err) {
    console.error("❌ Delete profile controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const forgotPasswordSendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await forgotPasswordSendOtpService(email);
    res.json(result);
  } catch (err) {
    console.error("❌ Forgot password send OTP error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const result = await resetPasswordWithOtpService(email, otp, newPassword);
    res.json(result);
  } catch (err) {
    console.error("❌ Reset password with OTP error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const registerPhase3 = async (req, res) => {
  try {
    const { name, email, password, phone, organization, state, city, designation, photo, documentProof, documentProofBack, coordinatorCode, attemptId, registrationToken } = req.body;
    const result = await registerPhase3Service({
      name,
      email,
      password,
      phone,
      organization,
      state,
      city,
      designation,
      photo,
      documentProof,
      documentProofBack,
      coordinatorCode,
      attemptId,
      registrationToken
    });
    res.json(result);
  } catch (err) {
    console.error("❌ Register Phase 3 controller error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const verifyEmailToken = async (req, res) => {
  try {
    const { token } = req.body;
    const result = await verifyEmailTokenService(token);
    res.json(result);
  } catch (err) {
    console.error("❌ Verify Email Token error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await resendVerificationEmailService(email);
    res.json(result);
  } catch (err) {
    console.error("❌ Resend Verification Email error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    const result = await googleAuthService(token);
    res.json(result);
  } catch (err) {
    console.error("❌ Google Auth controller error:", err);
    res.status(401).json({ success: false, message: "Google authentication failed. Please try again." });
  }
};

