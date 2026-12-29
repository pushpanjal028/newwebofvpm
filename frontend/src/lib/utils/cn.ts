import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export { getErrorMessage } from "@/lib/utils/get-error-message";
export { isClient } from "@/lib/utils/is-client";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function resolveAssetSrc(asset: string | { src: string }): string {
  return typeof asset === "string" ? asset : asset.src;
}
