import type { IGalleryDocument } from "@/db/models/gallery";
import { GALLERY_CONFIG } from "@/modules/gallery/utils/gallery.constant";
import type { GalleryPhotoDTO } from "@/modules/gallery/utils/gallery.types";

export const toGalleryPhotoDTO = (
  photo: IGalleryDocument,
): GalleryPhotoDTO => ({
  id: photo._id.toString(),
  _id: photo._id.toString(),
  title: photo.title,
  imageUrl: photo.imageUrl,
  category: photo.category || GALLERY_CONFIG.DEFAULT_CATEGORY,
  ...(photo.uploadedBy ? { uploadedBy: photo.uploadedBy.toString() } : {}),
  createdAt: photo.createdAt,
  updatedAt: photo.updatedAt,
});

export const toGalleryPhotoListDTO = (
  photos: IGalleryDocument[],
): GalleryPhotoDTO[] => photos.map(toGalleryPhotoDTO);
