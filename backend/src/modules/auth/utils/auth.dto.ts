import type { IMemberCard } from "@/db/models/member-card";
import type { IUser, IUserDocument } from "@/db/models/user";
import type {
  AuthUserDTO,
  GoogleProfileDTO,
  UpdatedProfileUserDTO,
} from "@/modules/auth/utils/auth.types";

export const toAuthUserDTO = (
  user: IUserDocument,
  options: { includePhoto?: boolean } = {},
): AuthUserDTO => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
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
  memberCard?: IMemberCard;
} => {
  if (memberCard) {
    return {
      ...user,
      memberCard,
    };
  }
  return user;
};

export const toGoogleProfileDTO = (
  profile: GoogleProfileDTO,
): GoogleProfileDTO => ({
  name: profile.name,
  email: profile.email,
  picture: profile.picture,
});
