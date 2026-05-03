import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type {
  GenericSuccessResponse,
  MenuItemFormData,
  MenuItemsResponse,
} from "@/lib/types";
import { api } from "@/services/api";

export function useMenuItems(restaurantId: number) {
  return useQuery<MenuItemsResponse, Error>({
    queryKey: ["/restaurant", restaurantId, "menu"],
    queryFn: () => api.getMenuItems(restaurantId),
    enabled: !!restaurantId,
  });
}

export function useCreateMenuItem() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { restaurantId: number; data: MenuItemFormData }
  >({
    mutationFn: ({ restaurantId, data }) => api.createMenuItem(restaurantId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["/restaurant", variables.restaurantId, "menu"],
      });
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
    },
  });
}

export function useUpdateMenuItem() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { id: number; restaurantId: number; data: MenuItemFormData | Partial<MenuItemFormData> }
  >({
    mutationFn: ({ id, data }) => api.updateMenuItem(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["/restaurant", variables.restaurantId, "menu"],
      });
    },
  });
}

export function useDeleteMenuItem() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { id: number; restaurantId: number }
  >({
    mutationFn: ({ id }) => api.deleteMenuItem(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["/restaurant", variables.restaurantId, "menu"],
      });
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
    },
  });
}
