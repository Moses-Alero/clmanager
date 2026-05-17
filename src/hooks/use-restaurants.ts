import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type {
  AdminRestaurant,
  GenericSuccessResponse,
  RestaurantFormData,
  RestaurantsResponse,
  UpdateRestaurantStatusRequest,
} from "@/lib/types";
import { api } from "@/services/api";

export function useRestaurants() {
  return useQuery<RestaurantsResponse, Error>({
    queryKey: ["/restaurant"],
    queryFn: () => api.getRestaurants(),
  });
}

export function useRestaurant(id: number) {
  return useQuery<AdminRestaurant, Error>({
    queryKey: ["/restaurant", id],
    queryFn: async () => {
      const response = await queryClient.ensureQueryData<RestaurantsResponse>({
        queryKey: ["/restaurant"],
        queryFn: () => api.getRestaurants(),
      });

      const restaurant = response.result.find((item) => item.id === id);

      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      return restaurant;
    },
    enabled: !!id,
  });
}

export function useCreateRestaurant() {
  return useMutation<GenericSuccessResponse, Error, RestaurantFormData>({
    mutationFn: (data) => api.createRestaurant(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
    },
  });
}

export function useUpdateRestaurant() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { id: number; data: RestaurantFormData }
  >({
    mutationFn: ({ id, data }) => api.updateRestaurant(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
      queryClient.invalidateQueries({
        queryKey: ["/restaurant", variables.id],
      });
    },
  });
}

export function useUpdateRestaurantStatus() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { id: number; data: UpdateRestaurantStatusRequest }
  >({
    mutationFn: ({ id, data }) => api.updateRestaurantStatus(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
      queryClient.invalidateQueries({ queryKey: ["/restaurant", variables.id] });
    },
  });
}

export function useDeleteRestaurant() {
  return useMutation<GenericSuccessResponse, Error, number>({
    mutationFn: (id) => api.deleteRestaurant(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/restaurant"] });
      queryClient.removeQueries({ queryKey: ["/restaurant", id] });
    },
  });
}
