import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { envConfig } from "@/config/env";
import { MEMBER_CONFIG } from "@/modules/member/utils/member.constant";
import { buildMemberIdCardHtml } from "@/modules/member/utils/member.template";
import type { MemberCardPdfInput } from "@/modules/member/utils/member.types";
import { fileStorageProvider } from "@/providers/file-storage";
import { pdfProvider } from "@/providers/pdf";
import { translationProvider } from "@/providers/translation";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendAssetsDir = path.resolve(
  __dirname,
  "../../../../../frontend/src/assets",
);
const backendUploadsDir = path.resolve(__dirname, "../../../../uploads");

function getBase64Image(filePath: string): string {
  try {
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).replace(".", "") || "png";
      const base64 = fs.readFileSync(filePath, "base64");
      return `data:image/${ext};base64,${base64}`;
    }
  } catch (error) {
    console.error("Error reading image for base64:", error);
  }
  return "";
}

async function resolvePhotoBase64(
  memberData: MemberCardPdfInput,
): Promise<string> {
  if (
    memberData.localPhotoPath &&
    !memberData.localPhotoPath.startsWith("http")
  ) {
    if (envConfig.AWS_BUCKET_NAME) {
      try {
        const url = await fileStorageProvider.generatePresignedGetUrl(
          memberData.localPhotoPath,
        );
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const ext =
          path.extname(memberData.localPhotoPath).replace(".", "") || "png";
        return `data:image/${ext};base64,${Buffer.from(arrayBuffer).toString("base64")}`;
      } catch (error) {
        console.error("Error fetching photo from S3 URL:", error);
        return "";
      }
    }

    const cleanPath = memberData.localPhotoPath
      .replace(/^[/\\]?uploads[/\\]/, "")
      .replace(/^[/\\]/, "");
    const photoPath = path.join(backendUploadsDir, cleanPath);
    return getBase64Image(photoPath);
  }

  if (
    memberData.localPhotoPath &&
    memberData.localPhotoPath.startsWith("http")
  ) {
    try {
      const response = await fetch(memberData.localPhotoPath);
      const arrayBuffer = await response.arrayBuffer();
      const contentType = response.headers.get("content-type") || "image/png";
      return `data:${contentType};base64,${Buffer.from(arrayBuffer).toString("base64")}`;
    } catch (error) {
      console.error("Error fetching photo from HTTP URL:", error);
      return "";
    }
  }

  if (memberData.photoUrl && memberData.photoUrl.startsWith("data:")) {
    return memberData.photoUrl;
  }

  return "";
}

export async function generateCardPDF(
  memberData: MemberCardPdfInput,
): Promise<Buffer> {
  const [nameHi, designationHi, cityHi, stateHi, photoBase64] =
    await Promise.all([
      translationProvider.translateText(memberData.name, {
        from: "en",
        to: "hi",
      }),
      translationProvider.translateText(memberData.designation ?? "", {
        from: "en",
        to: "hi",
      }),
      translationProvider.translateText(memberData.city ?? "", {
        from: "en",
        to: "hi",
      }),
      translationProvider.translateText(memberData.state ?? "", {
        from: "en",
        to: "hi",
      }),
      resolvePhotoBase64(memberData),
    ]);

  const addressHi = [cityHi, stateHi].filter(Boolean).join(", ");
  const logoBase64 = getBase64Image(
    path.join(frontendAssetsDir, "logo perfect.png"),
  );
  const sigBase64 = getBase64Image(
    path.join(frontendAssetsDir, "signatures.png"),
  );

  const htmlContent = buildMemberIdCardHtml({
    membershipId: memberData.membershipId,
    nameHi,
    designationHi,
    addressHi,
    phone: memberData.phone,
    logoBase64,
    photoBase64,
    sigBase64,
    validFromStr: memberData.validFromStr,
    validUntilStr: memberData.validUntilStr,
  });

  try {
    return await pdfProvider.renderHtmlToPdf(htmlContent, {
      width: MEMBER_CONFIG.CARD_PDF_DIMENSIONS.width,
      height: MEMBER_CONFIG.CARD_PDF_DIMENSIONS.height,
      printBackground: true,
      margin: { top: "0px", bottom: "0px", left: "0px", right: "0px" },
    });
  } catch (error) {
    console.error("Error generating PDF with Puppeteer:", error);
    throw error;
  }
}
