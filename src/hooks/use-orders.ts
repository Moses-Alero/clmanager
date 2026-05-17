import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { OrdersResponse } from "@/lib/types";

export function useOrders(page: number, pageSize: number) {
  return useQuery<OrdersResponse, Error>({
    queryKey: ["/referral/orders/all", page, pageSize],
    queryFn: () => api.getOrders(page, pageSize),
    retry: false,
  });
}
