import { create } from "zustand";

import { getRoleHomeRoute, routes } from "@/config/routes";
import { USER_TYPE } from "@/lib/constants/cookies";
import type { IUser } from "@/types/user";

export interface MenuItem {
  label: string;
  href: string;
}

interface MenuState {
  menuItems: MenuItem[];
  defaultRedirectUrl: string;
  setMenuForUser: (user: Pick<IUser, "isAdmin" | "userType">) => {
    defaultRedirectUrl: string;
    menuItems: MenuItem[];
  };
  resetMenu: () => void;
}

function buildMenuForUser(user: Pick<IUser, "isAdmin" | "userType">): MenuItem[] {
  if (user.isAdmin || user.userType === USER_TYPE.ADMIN) {
    return [
      { label: "Admin Console", href: routes.admin.dashboard },
      { label: "My Workspace", href: routes.account.dashboard },
    ];
  }

  return [{ label: "Dashboard", href: routes.account.dashboard }];
}

export const useMenuStore = create<MenuState>((set) => ({
  menuItems: [],
  defaultRedirectUrl: routes.account.dashboard,
  setMenuForUser: (user) => {
    const userType = user.isAdmin ? USER_TYPE.ADMIN : user.userType;
    const defaultRedirectUrl = getRoleHomeRoute(userType);
    const menuItems = buildMenuForUser(user);
    set({ menuItems, defaultRedirectUrl });
    return { defaultRedirectUrl, menuItems };
  },
  resetMenu: () => {
    set({ menuItems: [], defaultRedirectUrl: routes.account.dashboard });
  },
}));
