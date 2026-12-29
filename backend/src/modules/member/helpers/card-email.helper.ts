import { envConfig } from "@/config/env";
import { MEMBER_CONFIG } from "@/modules/member/utils/member.constant";
import { buildMemberCardEmail } from "@/modules/member/utils/member.template";
import { emailProvider } from "@/providers/email";

export async function sendCardEmail(
  memberEmail: string,
  memberName: string,
  pdfBuffer: Buffer,
): Promise<void> {
  try {
    const { subject, text } = buildMemberCardEmail(memberName);

    await emailProvider.sendMail({
      from: envConfig.FROM_EMAIL ?? MEMBER_CONFIG.DEFAULT_FROM_EMAIL,
      to: memberEmail,
      subject,
      text,
      attachments: [
        {
          filename: "VPMH_Member_ICard.pdf",
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
  } catch (error) {
    console.error("❌ Error sending I-Card email:", error);
    throw error;
  }
}
