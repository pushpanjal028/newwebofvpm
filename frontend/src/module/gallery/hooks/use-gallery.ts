import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  ICreateGalleryPhotoRequest,
  IGalleryPhotoDTO,
  TCreateGalleryPhotoResponse,
  TDeleteGalleryPhotoResponse,
  TGalleryPhotosResponse,
} from "@/module/gallery/types";
import {
  API_GALLERY_URL,
  GALLERY_PHOTOS_QUERY_KEY,
} from "@/module/gallery/utils/constants";
import type { ApiError } from "@/types/api-response";

export const useGalleryPhotosQuery = () => {
  return useQuery<IGalleryPhotoDTO[], ApiError>({
    queryKey: GALLERY_PHOTOS_QUERY_KEY,
    queryFn: async () => {
      const response =
        await apiClient.get<TGalleryPhotosResponse>(API_GALLERY_URL);
      return response.data.data;
    },
  });
};

export const useCreateGalleryPhotoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    IGalleryPhotoDTO,
    ApiError,
    ICreateGalleryPhotoRequest
  >({
    mutationFn: async (photoData) => {
      const response = await apiClient.post<TCreateGalleryPhotoResponse>(
        API_GALLERY_URL,
        photoData,
      );
      return response.data.data;
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: GALLERY_PHOTOS_QUERY_KEY,
      });
    },
  });
};

export const useDeleteGalleryPhotoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<TDeleteGalleryPhotoResponse, ApiError, string>({
    mutationFn: async (id) => {
      const response = await apiClient.delete<TDeleteGalleryPhotoResponse>(
        `${API_GALLERY_URL}/${id}`,
      );
      return response.data;
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: GALLERY_PHOTOS_QUERY_KEY,
      });
    },
  });
};
