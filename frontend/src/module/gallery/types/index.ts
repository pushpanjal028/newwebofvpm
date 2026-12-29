import type { ApiResponse } from "@/types/api-response";

export interface IGalleryPhotoDTO {
  _id: string;
  id?: string;
  title: string;
  imageUrl: string;
  category?: string;
  createdAt: string;
}

export interface ICreateGalleryPhotoRequest {
  title: string;
  imageUrl: string;
  category?: string;
}

export type TGalleryPhotosResponse = ApiResponse<IGalleryPhotoDTO[]>;
export type TCreateGalleryPhotoResponse = ApiResponse<IGalleryPhotoDTO>;
export type TDeleteGalleryPhotoResponse = ApiResponse<null>;
