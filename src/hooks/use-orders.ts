import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { OrdersResponse } from "@/lib/types";

export function useOrders() {
  return useQuery<OrdersResponse, Error>({
    queryKey: ["/referral/orders/all"],
    queryFn: () => api.getOrders(),
    retry: false,
  });
}
