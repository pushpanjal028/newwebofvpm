import { z } from "zod";
import { validateBody } from "@/middleware/validate";

export const createGalleryPhotoSchema = z.object({
  title: z.string().trim().min(1, "Photo title and image are required."),
  imageUrl: z.string().trim().min(1, "Photo title and image are required."),
  category: z.string().trim().optional(),
});

export const galleryValidators = {
  createPhoto: validateBody(createGalleryPhotoSchema),
};
