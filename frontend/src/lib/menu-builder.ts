import {
  adminMenuItems,
  footerBaseMenuItems,
  footerGuestRegistrationItem,
  guestMenuItems,
  getMemberIdCardMenuItem,
  memberMenuItems,
  type MenuItem,
  publicMenuItems,
} from "@/config/menu-items";
import { USER_TYPE } from "@/lib/constants/cookies";
import type { IUser } from "@/types/user";

export type MenuUser = Pick<IUser, "isAdmin" | "userType"> &
  Partial<Pick<IUser, "membershipId" | "approvalStatus">>;

export function isAdminUser(user?: MenuUser | null): boolean {
  return Boolean(user && (user.isAdmin || user.userType === USER_TYPE.ADMIN));
}

export function buildMenuForUser(user: MenuUser): MenuItem[] {
  if (isAdminUser(user)) {
    return adminMenuItems;
  }

  if (user.approvalStatus === "approved" && user.membershipId) {
    return [...memberMenuItems, getMemberIdCardMenuItem(user.membershipId)];
  }

  return memberMenuItems;
}

export function getNavbarLinks({
  isAuthenticated,
  user,
}: {
  isAuthenticated: boolean;
  user?: MenuUser | null;
}): MenuItem[] {
  if (!isAuthenticated) {
    return guestMenuItems;
  }

  if (user) {
    const primaryWorkspaceItem = buildMenuForUser(user)[0];
    return primaryWorkspaceItem
      ? [...publicMenuItems, primaryWorkspaceItem]
      : publicMenuItems;
  }

  return publicMenuItems;
}

export function getFooterQuickLinks({
  isAuthenticated,
  user,
}: {
  isAuthenticated: boolean;
  user?: MenuUser | null;
}): MenuItem[] {
  if (!isAuthenticated) {
    return [
      ...footerBaseMenuItems.slice(0, 4),
      footerGuestRegistrationItem,
      ...footerBaseMenuItems.slice(4),
    ];
  }

  if (user) {
    const primaryWorkspaceItem = buildMenuForUser(user)[0];
    return primaryWorkspaceItem
      ? [...footerBaseMenuItems, primaryWorkspaceItem]
      : footerBaseMenuItems;
  }

  return footerBaseMenuItems;
}
