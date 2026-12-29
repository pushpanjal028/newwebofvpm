import type { IMemberCard } from "@/db/models/member-card";
import type { IUser, IUserDocument } from "@/db/models/user";
import { USER_TYPE, type UserType } from "@/enums/common.enum";
import type {
  AuthUserDTO,
  GoogleProfileDTO,
  UpdatedProfileUserDTO,
} from "@/modules/auth/utils/auth.types";

const getUserType = (isAdmin: boolean): UserType =>
  isAdmin ? USER_TYPE.ADMIN : USER_TYPE.MEMBER;

export const toAuthUserDTO = (
  user: IUserDocument,
  options: { includePhoto?: boolean } = {},
): AuthUserDTO => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  userType: getUserType(user.isAdmin),
  membershipId: user.membershipId,
  paymentStatus: user.paymentStatus,
  approvalStatus: user.approvalStatus,
  ...(options.includePhoto ? { photo: user.photo } : {}),
});

export const toUpdatedProfileUserDTO = (
  user: IUserDocument,
): UpdatedProfileUserDTO => ({
  id: user._id.toString(),
  _id: user._id.toString(),
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  userType: getUserType(user.isAdmin),
  phone: user.phone,
  organization: user.organization,
  state: user.state,
  city: user.city,
  designation: user.designation,
  photo: user.photo,
  documentProof: user.documentProof,
  documentProofBack: user.documentProofBack,
  paymentStatus: user.paymentStatus,
  paymentReferenceId: user.paymentReferenceId,
  paymentScreenshot: user.paymentScreenshot,
  approvalStatus: user.approvalStatus,
  membershipId: user.membershipId,
  issueDate: user.issueDate,
  expiryDate: user.expiryDate,
});

export const toProfileDTO = (
  user: Omit<IUser, "password"> & { _id: unknown },
  memberCard?: IMemberCard | null,
): Omit<IUser, "password"> & {
  _id: unknown;
  id: string;
  userType: UserType;
  memberCard?: IMemberCard;
} => {
  const base = {
    ...user,
    id: String(user._id),
    userType: getUserType(Boolean(user.isAdmin)),
  };

  if (memberCard) {
    return {
      ...base,
      memberCard,
    };
  }
  return base;
};

export const toGoogleProfileDTO = (
  profile: GoogleProfileDTO,
): GoogleProfileDTO => ({
  name: profile.name,
  email: profile.email,
  picture: profile.picture,
});
