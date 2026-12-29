import { create } from "zustand";

import type { MenuItem } from "@/config/menu-items";
import { getRoleHomeRoute, routes } from "@/config/routes";
import { USER_TYPE } from "@/lib/constants/cookies";
import {
  buildMenuForUser,
  isAdminUser,
  type MenuUser,
} from "@/lib/menu-builder";

export type { MenuItem };

interface MenuState {
  menuItems: MenuItem[];
  defaultRedirectUrl: string;
  setMenuForUser: (user: MenuUser) => {
    defaultRedirectUrl: string;
    menuItems: MenuItem[];
  };
  resetMenu: () => void;
}

export const useMenuStore = create<MenuState>((set) => ({
  menuItems: [],
  defaultRedirectUrl: routes.account.dashboard,
  setMenuForUser: (user) => {
    const userType = isAdminUser(user) ? USER_TYPE.ADMIN : user.userType;
    const defaultRedirectUrl = getRoleHomeRoute(userType);
    const menuItems = buildMenuForUser(user);
    set({ menuItems, defaultRedirectUrl });
    return { defaultRedirectUrl, menuItems };
  },
  resetMenu: () => {
    set({ menuItems: [], defaultRedirectUrl: routes.account.dashboard });
  },
}));
