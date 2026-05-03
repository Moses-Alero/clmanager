import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { api } from "@/services/api";
import type {
  CreateLocationRequest,
  GenericSuccessResponse,
  LocationsResponse,
  LocationResponse,
  RestaurantLocationPriceResponse,
  RestaurantLocationPricesResponse,
  UpdateLocationRequest,
  UpsertRestaurantLocationPriceRequest,
} from "@/lib/types";

export function useLocations() {
  return useQuery<LocationsResponse, Error>({
    queryKey: ["/location"],
    queryFn: () => api.getLocations(),
  });
}

export function useCreateLocation() {
  return useMutation<LocationResponse, Error, CreateLocationRequest>({
    mutationFn: (data) => api.createLocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/location"] });
    },
  });
}

export function useUpdateLocation() {
  return useMutation<LocationResponse, Error, { id: number; data: UpdateLocationRequest }>({
    mutationFn: ({ id, data }) => api.updateLocation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/location"] });
    },
  });
}

export function useDeleteLocation() {
  return useMutation<GenericSuccessResponse, Error, number>({
    mutationFn: (id) => api.deleteLocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/location"] });
      queryClient.invalidateQueries({ queryKey: ["/location-prices"] });
    },
  });
}

export function useRestaurantLocationPrices(restaurantId: number) {
  return useQuery<RestaurantLocationPricesResponse, Error>({
    queryKey: ["/location-prices", restaurantId],
    queryFn: () => api.getRestaurantLocationPrices(restaurantId),
    enabled: !!restaurantId,
  });
}

export function useUpsertRestaurantLocationPrice() {
  return useMutation<
    RestaurantLocationPriceResponse,
    Error,
    UpsertRestaurantLocationPriceRequest
  >({
    mutationFn: (data) => api.upsertRestaurantLocationPrice(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/location-prices", variables.restaurant_id] });
    },
  });
}

export function useDeleteRestaurantLocationPrice() {
  return useMutation<
    GenericSuccessResponse,
    Error,
    { restaurantId: number; locationId: number }
  >({
    mutationFn: ({ restaurantId, locationId }) =>
      api.deleteRestaurantLocationPrice(restaurantId, locationId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/location-prices", variables.restaurantId] });
    },
  });
}
