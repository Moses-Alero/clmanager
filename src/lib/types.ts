export interface ApiResponseBase {
  status: "success" | "error";
  status_code: number;
  message: string;
}

export interface GenericSuccessResponse extends ApiResponseBase {
  status: "success";
}

export interface ErrorResponse extends ApiResponseBase {
  status: "error";
}

export interface AdminRestaurant {
  id?: number;
  name: string;
  image_url?: string | null;
  plate_price?: number | null;
  delivery_fee?: number | null;
  total_menu_items?: number | null;
}

export interface AdminMenuItem {
  id?: number;
  restaurant_id?: number;
  name: string;
  image_url?: string | null;
  price?: number | null;
  max_portion?: number | null;
  dish_type?: "main" | "side" | "drink" | "chicken";
  status?: "available" | "unavailable";
}

export interface Ambassador {
  code: string;
  name?: string | null;
  sales_count?: number | null;
}

export interface Order {
  id: number;
  restaurant_id: number;
  user_id: number;
  paid_status: string;
  status: string;
  user_info?: string | null;
  referral_code?: string | null;
  created_at: string;
}

export interface Location {
  id: number;
  name: string;
}

export interface RestaurantLocationPrice {
  id: number;
  restaurant_id: number;
  location_id: number;
  price: number;
  location: Location;
}

export interface ApiListResponse<T> extends ApiResponseBase {
  result: T[];
}

export interface ApiItemResponse<T> extends ApiResponseBase {
  result: T;
}

export type RestaurantsResponse = ApiListResponse<AdminRestaurant>;
export type MenuItemsResponse = ApiListResponse<AdminMenuItem>;
export type AmbassadorsResponse = ApiListResponse<Ambassador>;
export type OrdersResponse = ApiListResponse<Order>;
export type LocationsResponse = ApiListResponse<Location>;
export type RestaurantLocationPricesResponse = ApiListResponse<RestaurantLocationPrice>;
export type LocationResponse = ApiItemResponse<Location>;
export type RestaurantLocationPriceResponse = ApiItemResponse<RestaurantLocationPrice>;

export interface RestaurantFormData {
  name: string;
  image_url?: string | null;
  plate_price?: number | null;
  delivery_fee?: number | null;
}

export interface MenuItemFormData {
  name: string;
  image_url?: string | null;
  price?: number | null;
  max_portion?: number | null;
  dish_type: "main" | "side" | "drink" | "chicken";
  status: "available" | "unavailable";
}

export interface CreateLocationRequest {
  name: string;
}

export interface UpdateLocationRequest {
  name: string;
}

export interface UpsertRestaurantLocationPriceRequest {
  restaurant_id: number;
  location_id: number;
  price: number;
}

export interface CreateAmbassadorRequest {
  code: string;
  name?: string | null;
}

export interface MenuItemFilters {
  search: string;
  dishType: string;
  status: string;
}
