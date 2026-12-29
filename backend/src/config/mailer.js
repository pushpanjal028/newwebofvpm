// Compatibility bridge for unconverted legacy callers.
// New TypeScript modules must import { emailProvider } from "@/providers/email".
import { emailProvider } from "@/providers/email";

export default {
  sendMail: (options) => emailProvider.sendMail(options),
};
