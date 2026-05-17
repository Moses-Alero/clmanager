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
  supports_fractional_quantity?: boolean;
  is_active?: boolean;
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
  id?: number;
  code: string;
  name?: string | null;
  enabled: boolean;
  sales_count?: number | null;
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

export interface Pagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface AdminOrderUser {
  id: number;
  telegram_id: number;
  username?: string | null;
  first_name: string;
  last_name?: string | null;
  email?: string | null;
}

export interface AdminOrderItem {
  order_item_id: number;
  menu_item_id: number;
  name: string;
  image_url?: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  status: string;
}

export interface AdminOrderGroup {
  id: number;
  restaurant_id: number;
  restaurant_name: string;
  paid_status: string;
  status: string;
  items: AdminOrderItem[];
}

export interface AdminOrder {
  cart_id: number;
  code: string;
  status: string;
  created_at: string;
  updated_at: string;
  customer: AdminOrderUser;
  location?: Location | null;
  user_info?: string | null;
  referral_code?: string | null;
  amount_paid?: number | null;
  payment_reference?: string | null;
  payment_status?: string | null;
  paid_at?: string | null;
  orders: AdminOrderGroup[];
}

export interface AdminOrdersPage {
  items: AdminOrder[];
  pagination: Pagination;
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
export type AmbassadorResponse = ApiItemResponse<Ambassador>;
export type OrdersResponse = ApiItemResponse<AdminOrdersPage>;
export type LocationsResponse = ApiListResponse<Location>;
export type RestaurantLocationPricesResponse = ApiListResponse<RestaurantLocationPrice>;
export type LocationResponse = ApiItemResponse<Location>;
export type RestaurantLocationPriceResponse = ApiItemResponse<RestaurantLocationPrice>;

export interface RestaurantFormData {
  name: string;
  image_url?: string | null;
  plate_price?: number | null;
  delivery_fee?: number | null;
  supports_fractional_quantity?: boolean;
  is_active?: boolean;
}

export interface MenuItemFormData {
  name: string;
  image_url?: string | null;
  price?: number | null;
  max_portion?: number | null;
  dish_type: "main" | "side" | "drink" | "chicken";
  status: "available" | "unavailable";
}

export interface UpdateRestaurantStatusRequest {
  is_active: boolean;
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

export interface UpdateAmbassadorStatusRequest {
  enabled: boolean;
}

export interface MenuItemFilters {
  search: string;
  dishType: string;
  status: string;
}
