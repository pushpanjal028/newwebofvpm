export interface EmailTemplateContent {
  subject: string;
  html?: string;
  text?: string;
}

export const buildRegistrationOtpEmail = (
  otp: string,
  year: number = new Date().getFullYear(),
): EmailTemplateContent => ({
  subject: "Verify Your Email - Vishwa Patrakar Mahasangh",
  html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; border-bottom: 2px solid #f59e0b; padding-bottom: 15px; margin-bottom: 20px;">
          <h2 style="color: #1e293b; margin: 0; text-transform: uppercase; letter-spacing: 1px;">Vishwa Patrakar Mahasangh</h2>
          <p style="color: #f59e0b; margin: 5px 0 0 0; font-size: 11px; font-weight: bold; letter-spacing: 2px;">GLOBAL JOURNALIST ASSOCIATION</p>
        </div>
        
        <div style="color: #334155; line-height: 1.6; font-size: 14px;">
          <p>Hello,</p>
          <p>Thank you for starting the registration process with Vishwa Patrakar Mahasangh. To verify your email address, please enter the following 6-digit verification code (OTP) in the registration form:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: 900; color: #b45309; background-color: #fef3c7; border: 1px dashed #f59e0b; padding: 12px 30px; letter-spacing: 6px; border-radius: 8px;">${otp}</span>
          </div>
          
          <p style="color: #ef4444; font-size: 12px; font-weight: bold;">⚠️ Note: This OTP is confidential and will expire in 10 minutes.</p>
          <p>If you did not initiate this registration, please ignore this email.</p>
        </div>

        <div style="text-align: center; border-top: 1px solid #e2e8f0; margin-top: 35px; padding-top: 15px; font-size: 11px; color: #94a3b8;">
          <p>This is an automated security verification email. Please do not reply directly.</p>
          <p>&copy; ${year} Vishwa Patrakar Mahasangh. All Rights Reserved.</p>
        </div>
      </div>
    `,
});

export const buildWelcomeEmail = (params: {
  name: string;
  designation: string;
  state: string;
  city: string;
}): EmailTemplateContent => ({
  subject: "Welcome to Vishwa Patrakar Mahasangh (VPMH)",
  text: `Dear ${params.name},

Thank you for registering with Vishwa Patrakar Mahasangh (VPMH).

We have received your application:
Name: ${params.name}
Designation: ${params.designation}
State/City: ${params.state}, ${params.city}

Please log in and submit your registration fee using the UPI payment link to activate your membership.

Regards,
VPMH Team`,
});

export const buildAdminNewMemberEmail = (params: {
  name: string;
  email: string;
  phone: string;
  organization?: string;
}): EmailTemplateContent => ({
  subject: "New VPMH Member Registration",
  text: `A new member has registered:
Name: ${params.name}
Email: ${params.email}
Phone: ${params.phone}
Organization: ${params.organization || "N/A"}
`,
});

export const buildPasswordResetOtpEmail = (params: {
  name: string;
  otp: string;
  year?: number;
}): EmailTemplateContent => ({
  subject: "Password Reset Verification Code - Vishwa Patrakar Mahasangh",
  html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; border-bottom: 2px solid #f59e0b; padding-bottom: 15px; margin-bottom: 20px;">
          <h2 style="color: #1e293b; margin: 0; text-transform: uppercase; letter-spacing: 1px;">Vishwa Patrakar Mahasangh</h2>
          <p style="color: #f59e0b; margin: 5px 0 0 0; font-size: 11px; font-weight: bold; letter-spacing: 2px;">PASSWORD RECOVERY SERVICE</p>
        </div>
        
        <div style="color: #334155; line-height: 1.6; font-size: 14px;">
          <p>Hello ${params.name},</p>
          <p>We received a request to reset the password for your Vishwa Patrakar Mahasangh account. Please enter the following 6-digit OTP code to complete password recovery:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: 900; color: #b45309; background-color: #fef3c7; border: 1px dashed #f59e0b; padding: 12px 30px; letter-spacing: 6px; border-radius: 8px;">${params.otp}</span>
          </div>
          
          <p style="color: #ef4444; font-size: 12px; font-weight: bold;">⚠️ Note: This OTP is valid for 10 minutes. Do not share this code with anyone.</p>
          <p>If you did not request a password reset, please ignore this email.</p>
        </div>

        <div style="text-align: center; border-top: 1px solid #e2e8f0; margin-top: 35px; padding-top: 15px; font-size: 11px; color: #94a3b8;">
          <p>&copy; ${params.year ?? new Date().getFullYear()} Vishwa Patrakar Mahasangh. All Rights Reserved.</p>
        </div>
      </div>
    `,
});

export const buildPasswordResetSuccessEmail = (
  name: string,
): EmailTemplateContent => ({
  subject: "Password Reset Successful - Vishwa Patrakar Mahasangh",
  text: `Hello ${name},\n\nYour Vishwa Patrakar Mahasangh account password has been successfully reset.\n\nIf you did not perform this change, please contact support immediately.\n\nRegards,\nVPMH Team`,
});

export const buildVerificationEmail = (params: {
  name: string;
  verifyUrl: string;
}): EmailTemplateContent => ({
  subject: "Verify Your Email - Vishwa Patrakar Mahasangh",
  html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2>Email Verification</h2>
          <p>Hello ${params.name},</p>
          <p>Please verify your email by clicking the link below:</p>
          <a href="${params.verifyUrl}" style="display:inline-block; padding:10px 20px; background:#f59e0b; color:#fff; text-decoration:none; border-radius:5px;">Verify Email</a>
          <p>This link will expire in 24 hours.</p>
        </div>
      `,
});

export const buildContactFormEmail = (params: {
  fromName: string;
  fromEmail: string;
  message: string;
}): EmailTemplateContent => ({
  subject: `New Contact Submission from ${params.fromName}`,
  text: `You have received a new contact submission:
Name: ${params.fromName}
Email: ${params.fromEmail}
Message:
${params.message}`,
});
