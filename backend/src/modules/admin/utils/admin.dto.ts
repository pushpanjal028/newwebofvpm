import type { IMemberCard } from "@/db/models/member-card";
import type { IUser, IUserDocument } from "@/db/models/user";
import type {
  CreatedAdminDTO,
  SanitizedUserDTO,
} from "@/modules/admin/utils/admin.types";

export const toSanitizedUserDTO = (
  user: IUserDocument | (IUser & { _id: unknown }),
  memberCard?: IMemberCard | null,
): SanitizedUserDTO => {
  const plain =
    "toObject" in user && typeof user.toObject === "function"
      ? (user.toObject() as IUser & { _id: unknown })
      : { ...user };
  const { password: _password, ...safeUser } = plain;

  if (memberCard !== undefined) {
    return {
      ...safeUser,
      memberCard,
    };
  }

  return safeUser;
};

export const toCreatedAdminDTO = (user: IUserDocument): CreatedAdminDTO => ({
  id: user._id.toString(),
  email: user.email,
  role: user.adminRole,
});
