import type { IUserDocument } from "@/db/models/user";
import { tokenHelper } from "@/modules/auth/helpers/token.helper";
import type { LoginResult } from "@/modules/auth/utils/auth.types";

export const sessionHelper = {
  createSession(user: IUserDocument): LoginResult {
    const token = tokenHelper.signAuthToken({
      id: user._id.toString(),
      isAdmin: user.isAdmin,
    });

    return {
      token,
      user,
    };
  },
};
