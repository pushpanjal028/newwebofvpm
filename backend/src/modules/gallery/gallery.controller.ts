import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { parsePaginationParams } from "@/helpers/query";
import { galleryHelper } from "@/modules/gallery/helpers/gallery.helper";
import { GALLERY_RESPONSE_MESSAGES } from "@/modules/gallery/utils/gallery.constant";
import { toGalleryPhotoDTO } from "@/modules/gallery/utils/gallery.dto";
import type { TGalleryController } from "@/modules/gallery/utils/gallery.types";

function getAuthenticatedAdminId(req: Request): string {
  const userId = req.user?._id?.toString();
  if (!userId || !req.user?.isAdmin) {
    throw new AppError(
      GALLERY_RESPONSE_MESSAGES.UNAUTHORIZED_ADMIN,
      httpStatus.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
    );
  }
  return userId;
}

export class GalleryController {
  public getPublicPhotos: TGalleryController["getPublicPhotos"] = async (
    req,
    res,
  ) => {
    const { page, pageSize, skips } = parsePaginationParams(
      req.query.page,
      req.query.pageSize ?? req.query.limit,
    );
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";

    const photos = await galleryHelper.getPublicPhotos({
      page,
      pageSize,
      skips,
      ...(category ? { category } : {}),
    });

    return SuccessResponse(res, httpStatus.OK, {
      message: GALLERY_RESPONSE_MESSAGES.PHOTOS_FETCHED,
      data: photos,
    });
  };

  public createPhoto: TGalleryController["createPhoto"] = async (req, res) => {
    const adminId = getAuthenticatedAdminId(req);
    const photo = await galleryHelper.createPhoto(req.body, adminId);

    return SuccessResponse(res, httpStatus.CREATED, {
      message: GALLERY_RESPONSE_MESSAGES.PHOTO_CREATED,
      data: {
        photo: toGalleryPhotoDTO(photo),
      },
    });
  };

  public deletePhoto: TGalleryController["deletePhoto"] = async (req, res) => {
    await galleryHelper.deletePhoto(req.params.id);

    return SuccessResponse(res, httpStatus.OK, {
      message: GALLERY_RESPONSE_MESSAGES.PHOTO_DELETED,
    });
  };
}
