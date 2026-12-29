import { GALLERY_CATEGORY } from "@/modules/gallery/utils/gallery.enum";

export const GALLERY_RESPONSE_MESSAGES = {
  PHOTOS_FETCHED: "Gallery photos fetched successfully.",
  PHOTO_CREATED: "Gallery photo uploaded successfully.",
  PHOTO_DELETED: "Gallery photo deleted successfully.",

  // Error messages
  PHOTO_NOT_FOUND: "Gallery photo not found or already deleted.",
  INVALID_PHOTO_ID: "Invalid gallery photo ID.",
  UNAUTHORIZED_ADMIN: "Access denied. Administrator privileges required.",
} as const;

export const GALLERY_CONFIG = {
  DEFAULT_CATEGORY: GALLERY_CATEGORY.EVENTS,
} as const;
