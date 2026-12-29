export const GALLERY_CATEGORY = {
  EVENTS: "Events",
  ASSEMBLIES: "Assemblies",
  AWARDS: "Awards",
  TRAINING: "Training",
  GENERAL: "General",
} as const;

export type GalleryCategory =
  (typeof GALLERY_CATEGORY)[keyof typeof GALLERY_CATEGORY];
