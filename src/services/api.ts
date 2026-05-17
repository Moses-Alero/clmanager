import { apiRequest } from "@/lib/queryClient";
import type {
  AmbassadorResponse,
  AmbassadorsResponse,
  CreateAmbassadorRequest,
  CreateLocationRequest,
  GenericSuccessResponse,
  LocationsResponse,
  LocationResponse,
  MenuItemFormData,
  MenuItemsResponse,
  OrdersResponse,
  RestaurantFormData,
  RestaurantLocationPriceResponse,
  RestaurantLocationPricesResponse,
  RestaurantsResponse,
  UpdateAmbassadorStatusRequest,
  UpdateLocationRequest,
  UpdateRestaurantStatusRequest,
  UpsertRestaurantLocationPriceRequest,
} from "@/lib/types";

export const BASE_URL = "https://3sg1lkh5-8080.uks1.devtunnels.ms"; //"https://choplinks-bot.fly.dev";

export const api = {
  getRestaurants: async (): Promise<RestaurantsResponse> => {
    return apiRequest("/restaurant/");
  },

  createRestaurant: async (
    data: RestaurantFormData,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/restaurant/`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateRestaurant: async (
    id: number,
    data: RestaurantFormData,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/restaurant/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  updateRestaurantStatus: async (
    id: number,
    data: UpdateRestaurantStatusRequest,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/restaurant/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteRestaurant: async (id: number): Promise<GenericSuccessResponse> => {
    return apiRequest(`/restaurant/${id}`, {
      method: "DELETE",
    });
  },

  getMenuItems: async (restaurantId: number): Promise<MenuItemsResponse> => {
    return apiRequest(`/restaurant/${restaurantId}/menu`);
  },

  createMenuItem: async (
    restaurantId: number,
    data: MenuItemFormData,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/menu/${restaurantId}`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateMenuItem: async (
    id: number,
    data: MenuItemFormData | Partial<MenuItemFormData>,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/menu/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteMenuItem: async (id: number): Promise<GenericSuccessResponse> => {
    return apiRequest(`/menu/${id}`, {
      method: "DELETE",
    });
  },

  getLocations: async (): Promise<LocationsResponse> => {
    return apiRequest(`/location/`);
  },

  createLocation: async (
    data: CreateLocationRequest,
  ): Promise<LocationResponse> => {
    return apiRequest(`/location/`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateLocation: async (
    id: number,
    data: UpdateLocationRequest,
  ): Promise<LocationResponse> => {
    return apiRequest(`/location/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteLocation: async (id: number): Promise<GenericSuccessResponse> => {
    return apiRequest(`/location/${id}`, {
      method: "DELETE",
    });
  },

  getRestaurantLocationPrices: async (
    restaurantId: number,
  ): Promise<RestaurantLocationPricesResponse> => {
    return apiRequest(`/location-prices/restaurant/${restaurantId}`);
  },

  upsertRestaurantLocationPrice: async (
    data: UpsertRestaurantLocationPriceRequest,
  ): Promise<RestaurantLocationPriceResponse> => {
    return apiRequest(`/location-prices/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteRestaurantLocationPrice: async (
    restaurantId: number,
    locationId: number,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(
      `/location-prices/restaurant/${restaurantId}/location/${locationId}`,
      {
        method: "DELETE",
      },
    );
  },

  getAmbassadors: async (): Promise<AmbassadorsResponse> => {
    return apiRequest(`/referral/`);
  },

  createAmbassador: async (
    data: CreateAmbassadorRequest,
  ): Promise<GenericSuccessResponse> => {
    return apiRequest(`/referral/`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateAmbassadorStatus: async (
    code: string,
    data: UpdateAmbassadorStatusRequest,
  ): Promise<AmbassadorResponse> => {
    return apiRequest(`/referral/${encodeURIComponent(code)}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  getAmbassadorSales: async (
    startDate: string,
    endDate: string,
  ): Promise<AmbassadorsResponse> => {
    const query = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
    });

    return apiRequest(`/referral/ambassadors/sales?${query.toString()}`);
  },

  getOrders: async (page = 1, pageSize = 20): Promise<OrdersResponse> => {
    const query = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    return apiRequest(`/referral/orders/all?${query.toString()}`);
  },
};
