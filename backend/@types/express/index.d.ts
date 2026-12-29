import type { IUserDocument } from "@/db/models/user";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Express Request augmentation requires namespace merging
  namespace Express {
    interface Request {
      user?: IUserDocument;
    }
  }
}

export {};
