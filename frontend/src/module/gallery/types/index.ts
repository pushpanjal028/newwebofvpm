import type { ApiResponse } from "@/types/api-response";
import type { PaginatedResponse } from "@/types/pagination";

export interface IGalleryPhotoDTO {
  _id: string;
  id?: string;
  title: string;
  imageUrl: string;
  category?: string;
  createdAt: string;
}

export interface IListGalleryParams {
  page?: number;
  pageSize?: number;
  category?: string;
}

export type TInfiniteGalleryParams = Omit<IListGalleryParams, "page">;

export interface ICreateGalleryPhotoRequest {
  title: string;
  imageUrl: string;
  category?: string;
}

export type TGalleryPhotosResponse = ApiResponse<
  PaginatedResponse<IGalleryPhotoDTO>
>;
export type TCreateGalleryPhotoResponse = ApiResponse<IGalleryPhotoDTO>;
export type TDeleteGalleryPhotoResponse = ApiResponse<null>;
