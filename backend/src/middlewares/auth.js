// Compatibility bridge for unconverted legacy JS modules.
// New TypeScript modules must import { authMiddleware } from "@/middleware/auth".
export { authMiddleware as default, authMiddleware } from "@/middleware/auth";
