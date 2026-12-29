import axios from "axios";

export async function uploadToSignedUrl(
  presignedUrl: string,
  file: File,
): Promise<boolean> {
  await axios.put(presignedUrl, file, {
    headers: {
      "Content-Type": file.type,
    },
  });
  return true;
}
