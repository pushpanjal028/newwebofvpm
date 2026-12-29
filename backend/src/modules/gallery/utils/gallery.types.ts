import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";

export interface GetGalleryPhotosQuery {
  page: number;
  pageSize: number;
  skips: number;
  category?: string;
}

export interface CreateGalleryPhotoBody {
  title: string;
  imageUrl: string;
  category?: string;
}

export interface GalleryPhotoParams extends ParamsDictionary {
  id: string;
}

export interface GalleryPhotoDTO {
  id: string;
  _id: string;
  title: string;
  imageUrl: string;
  category: string;
  uploadedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

type TypedHandler<TBody = unknown> = RequestHandler<
  ParamsDictionary,
  unknown,
  TBody
>;

export interface TGalleryController {
  getPublicPhotos: RequestHandler;
  createPhoto: TypedHandler<CreateGalleryPhotoBody>;
  deletePhoto: RequestHandler<GalleryPhotoParams>;
}
