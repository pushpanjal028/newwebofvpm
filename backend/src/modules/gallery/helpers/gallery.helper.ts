import httpStatus from "http-status";
import mongoose from "mongoose";
import { ERROR_CODES } from "@/constants/error-codes";
import { Gallery, type IGalleryDocument } from "@/db/models/gallery";
import { AppError } from "@/helpers/app-error";
import {
  buildPaginatedResponse,
  type PaginatedResponseData,
} from "@/helpers/pagination";
import {
  createFacetPipeline,
  type FacetPageResult,
} from "@/helpers/query";
import {
  GALLERY_CONFIG,
  GALLERY_RESPONSE_MESSAGES,
} from "@/modules/gallery/utils/gallery.constant";
import { toGalleryPhotoListDTO } from "@/modules/gallery/utils/gallery.dto";
import type {
  CreateGalleryPhotoBody,
  GalleryPhotoDTO,
  GetGalleryPhotosQuery,
} from "@/modules/gallery/utils/gallery.types";

export const galleryHelper = {
  async getPublicPhotos(
    queryParams: GetGalleryPhotosQuery,
  ): Promise<PaginatedResponseData<GalleryPhotoDTO>> {
    const { page, pageSize, skips, category } = queryParams;
    const matchStage =
      category && category !== "All" ? [{ $match: { category } }] : [];

    const facetResult = await Gallery.aggregate<
      FacetPageResult<IGalleryDocument>
    >([
      ...matchStage,
      { $sort: { createdAt: -1, _id: -1 } },
      ...createFacetPipeline(page, skips, pageSize),
    ]);

    const firstPage = facetResult[0];
    const items = firstPage?.items ?? [];
    const total = firstPage?.total ?? 0;

    return buildPaginatedResponse(
      toGalleryPhotoListDTO(items),
      total,
      page,
      pageSize,
    );
  },

  async createPhoto(
    input: CreateGalleryPhotoBody,
    uploadedBy?: string,
  ): Promise<IGalleryDocument> {
    const photo = new Gallery({
      title: input.title,
      imageUrl: input.imageUrl,
      category: input.category?.trim() || GALLERY_CONFIG.DEFAULT_CATEGORY,
      ...(uploadedBy ? { uploadedBy } : {}),
    });

    await photo.save();
    return photo;
  },

  async deletePhoto(photoId: string): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(photoId)) {
      throw new AppError(
        GALLERY_RESPONSE_MESSAGES.INVALID_PHOTO_ID,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const photo = await Gallery.findByIdAndDelete(photoId);
    if (!photo) {
      throw new AppError(
        GALLERY_RESPONSE_MESSAGES.PHOTO_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }
  },
};
