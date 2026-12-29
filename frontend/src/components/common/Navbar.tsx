"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Globe, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import Logo from "@/assets/logo perfect.png";
import ProtectedImage from "@/components/common/ProtectedImage";
import { guestAuthItem } from "@/config/menu-items";
import { routes } from "@/config/routes";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useSignOut } from "@/hooks/use-sign-out";
import { buildMenuForUser, getNavbarLinks } from "@/lib/menu-builder";
import { cn, resolveAssetSrc } from "@/lib/utils/cn";
import { useMenuStore } from "@/stores/menu-store";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: {
          InlineLayout: { SIMPLE: string };
          new (options: Record<string, unknown>, id: string): unknown;
        };
      };
    };
  }
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const pathname = usePathname();
  const { signOut } = useSignOut(routes.home);
  const menuItems = useMenuStore((state) => state.menuItems);
  const setMenuForUser = useMenuStore((state) => state.setMenuForUser);
  const {
    user: userProfile,
    isLoggedIn,
    isSessionLoading,
    clearSessionCookieState,
  } = useAuthSession();

  const navLinks = getNavbarLinks({
    isAuthenticated: isLoggedIn || isSessionLoading,
    user: userProfile,
  });
  const accountMenuItems = userProfile
    ? menuItems.length > 0
      ? menuItems
      : buildMenuForUser(userProfile)
    : [];

  useEffect(() => {
    if (userProfile) {
      setMenuForUser(userProfile);
    }
  }, [userProfile, setMenuForUser]);

  useEffect(() => {
    setIsOpen(false);
    setIsDropdownOpen(false);
  }, [pathname]);

  // Force Light Mode
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      const element = document.getElementById("google_translate_element");
      if (element) {
        element.innerHTML = "";
      }
      if (window.google?.translate) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages:
              "en,hi,fr,es,de,it,zh-CN,ja,ru,ar,ko,pt,tr,ta,ml,te,bn,pa,gu,mr,ur,vi",
            layout:
              window.google.translate.TranslateElement.InlineLayout.SIMPLE,
          },
          "google_translate_element",
        );
      }
    };

    if (window.google?.translate) {
      window.googleTranslateElementInit();
    } else if (
      !document.querySelector('script[src*="translate.google.com"]')
    ) {
      const script = document.createElement("script");
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleLogout = () => {
    clearSessionCookieState();
    setIsDropdownOpen(false);
    void signOut();
  };

  const isActive = (path: string) => pathname === path;

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-all duration-300",
        scrolled ? "py-1 shadow-md" : "py-3 shadow-sm",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          {/* Logo */}
          <Link
            href={routes.home}
            id="navbar-logo-link"
            className="group flex items-center space-x-2 sm:space-x-3"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-md transition-colors group-hover:bg-blue-500/35" />
              <img
                src={resolveAssetSrc(Logo)}
                alt="VPM Logo"
                className="relative h-10 w-auto rounded-full border border-slate-200/50 bg-white p-0.5 object-contain md:h-12"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold leading-tight tracking-wider sm:text-sm md:text-lg">
                Vishwa Patrakar <span className="text-amber-600">Mahasangh</span>
              </span>
              <span className="mt-0.5 hidden text-[9px] font-semibold uppercase leading-none tracking-widest text-slate-500 transition-colors group-hover:text-amber-500/80 md:block">
                (Global organization of journalists)
              </span>
            </div>
          </Link>

          {/* Desktop Links & Auth + Single Shared Translate Control */}
          <div className="flex items-center space-x-1">
            <div className="hidden items-center space-x-1 lg:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold tracking-wide transition-all",
                    isActive(link.href)
                      ? "border border-slate-200/80 bg-slate-900/5 text-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.08)]"
                      : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-950",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {/* Profile Dropdown or Sign In */}
              {isLoggedIn && userProfile ? (
                <div className="relative ml-2">
                  <button
                    type="button"
                    aria-label="Account menu"
                    aria-expanded={isDropdownOpen}
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 rounded-full border bg-slate-50 p-1 transition-all hover:border-amber-400 hover:bg-white focus:outline-none"
                  >
                    <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-amber-500 text-xs font-black text-slate-950">
                      {userProfile.photo ? (
                        <ProtectedImage
                          fileKey={userProfile.photo}
                          alt="avatar"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (userProfile.name?.charAt(0) || "U").toUpperCase()
                      )}
                    </div>
                    <ChevronDown className="mr-1 h-3 w-3 text-slate-500" />
                  </button>

                  <AnimatePresence>
                    {isDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setIsDropdownOpen(false)}
                        />

                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
                        >
                          <div className="border-b bg-slate-50/50 p-3">
                            <p className="truncate text-xs font-bold text-slate-900">
                              {userProfile.name}
                            </p>
                            <p className="truncate font-mono text-[9px] text-slate-400">
                              {userProfile.email}
                            </p>
                          </div>
                          <div className="py-1">
                            {accountMenuItems.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsDropdownOpen(false)}
                                className={cn(
                                  "block px-4 py-2 text-xs font-bold transition-colors",
                                  isActive(item.href)
                                    ? "bg-amber-500/10 text-amber-700"
                                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-950",
                                )}
                              >
                                {item.label}
                              </Link>
                            ))}
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="flex w-full items-center gap-1.5 px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
                            >
                              <LogOut className="h-3.5 w-3.5" />
                              Sign Out
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              ) : !isSessionLoading ? (
                <Link
                  href={guestAuthItem.href}
                  className="ml-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold tracking-wide text-slate-950 shadow-[0_2px_8px_rgba(245,158,11,0.2)] transition-all hover:bg-amber-600"
                >
                  {guestAuthItem.label}
                </Link>
              ) : null}
            </div>

            {/* Single Google Translate Widget (shared across desktop & mobile) */}
            <div className="google-translate-wrapper ml-1 flex scale-90 items-center space-x-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 shadow-inner">
              <Globe className="hidden h-3.5 w-3.5 animate-pulse text-amber-500 sm:block" />
              <div id="google_translate_element" />
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
              className="mobile-menu-btn rounded-lg border border-transparent p-2 text-slate-600 transition-colors hover:border-slate-200 hover:bg-slate-900/5 hover:text-amber-500 lg:hidden"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-slate-200 bg-white backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 px-3 pb-5 pt-2 sm:px-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "block rounded-lg px-4 py-2.5 text-sm font-semibold tracking-wide transition-all",
                    isActive(link.href)
                      ? "border-l-4 border-amber-500 bg-amber-500/10 text-amber-600"
                      : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-950",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {isLoggedIn && userProfile ? (
                <div className="mt-2 space-y-1 border-t border-slate-200 pt-2">
                  <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Connected: {userProfile.name}
                  </p>
                  {accountMenuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "block rounded-lg px-4 py-2.5 text-sm font-bold transition-colors",
                        isActive(item.href)
                          ? "bg-amber-500/10 text-amber-600"
                          : "text-slate-700 hover:bg-slate-900/5",
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              ) : !isSessionLoading ? (
                <Link
                  href={guestAuthItem.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg bg-amber-500 px-4 py-2.5 text-center text-sm font-bold tracking-wide text-slate-950"
                >
                  {guestAuthItem.label}
                </Link>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
