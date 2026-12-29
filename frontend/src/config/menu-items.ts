import { routes } from "@/config/routes";

export interface MenuItem {
  label: string;
  href: string;
}

export const publicMenuItems: MenuItem[] = [
  { label: "Home", href: routes.home },
  { label: "About", href: routes.about },
  { label: "Academic Classes", href: routes.academy },
  { label: "Gallery", href: routes.gallery },
  { label: "Members", href: routes.members },
  { label: "News", href: routes.news },
  { label: "Contact", href: routes.contact },
];

export const guestRegistrationItem: MenuItem = {
  label: "Registration",
  href: routes.auth.registration,
};

export const guestMenuItems: MenuItem[] = [
  ...publicMenuItems.slice(0, 4),
  guestRegistrationItem,
  ...publicMenuItems.slice(4),
];

export const guestAuthItem: MenuItem = {
  label: "Sign In",
  href: routes.auth.login,
};

export const footerBaseMenuItems: MenuItem[] = [
  { label: "Home", href: routes.home },
  { label: "About Us", href: routes.about },
  { label: "Academic Classes", href: routes.academy },
  { label: "Gallery", href: routes.gallery },
  { label: "Members", href: routes.members },
  { label: "News", href: routes.news },
];

export const footerGuestRegistrationItem: MenuItem = {
  label: "Register",
  href: routes.auth.registration,
};

export const adminMenuItems: MenuItem[] = [
  { label: "Admin Console", href: routes.admin.dashboard },
  { label: "My Workspace", href: routes.account.dashboard },
];

export const memberMenuItems: MenuItem[] = [
  { label: "My Dashboard", href: routes.account.dashboard },
];

export function getMemberIdCardMenuItem(membershipId: string): MenuItem {
  return {
    label: "ID Card",
    href: routes.account.idCard(membershipId),
  };
}
