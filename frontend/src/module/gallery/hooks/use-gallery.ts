import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  ICreateGalleryPhotoRequest,
  IGalleryPhotoDTO,
  IListGalleryParams,
  TCreateGalleryPhotoResponse,
  TDeleteGalleryPhotoResponse,
  TGalleryPhotosResponse,
  TInfiniteGalleryParams,
} from "@/module/gallery/types";
import {
  API_GALLERY_URL,
  GALLERY_PHOTOS_QUERY_KEY,
} from "@/module/gallery/utils/constants";
import type { ApiError } from "@/types/api-response";
import type { PaginatedResponse } from "@/types/pagination";

export const useGalleryPhotosQuery = (
  params: IListGalleryParams = { page: 1, pageSize: 25 },
  enabled = true,
) => {
  return useQuery<PaginatedResponse<IGalleryPhotoDTO>, ApiError>({
    queryKey: [...GALLERY_PHOTOS_QUERY_KEY, params],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TGalleryPhotosResponse>(
        API_GALLERY_URL,
        {
          params: {
            page: params.page ?? 1,
            pageSize: params.pageSize ?? 25,
            ...(params.category && params.category !== "All"
              ? { category: params.category }
              : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    enabled,
    placeholderData: keepPreviousData,
  });
};

export const useInfiniteGalleryPhotosQuery = (
  filters: TInfiniteGalleryParams = {},
) => {
  return useInfiniteQuery<PaginatedResponse<IGalleryPhotoDTO>, ApiError>({
    queryKey: [...GALLERY_PHOTOS_QUERY_KEY, "infinite", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const response = await apiClient.get<TGalleryPhotosResponse>(
        API_GALLERY_URL,
        {
          params: {
            page: pageParam,
            pageSize: filters.pageSize ?? 12,
            ...(filters.category && filters.category !== "All"
              ? { category: filters.category }
              : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? (lastPage.pagination.nextPage ?? undefined)
        : undefined,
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
