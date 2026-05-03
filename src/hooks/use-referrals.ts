import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { queryClient } from "@/lib/queryClient";
import type {
  AmbassadorsResponse,
  CreateAmbassadorRequest,
  GenericSuccessResponse,
} from "@/lib/types";

export function useAmbassadors() {
  return useQuery<AmbassadorsResponse, Error>({
    queryKey: ["/referral"],
    queryFn: () => api.getAmbassadors(),
  });
}

export function useCreateAmbassador() {
  return useMutation<GenericSuccessResponse, Error, CreateAmbassadorRequest>({
    mutationFn: (data) => api.createAmbassador(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/referral"] });
    },
  });
}

export function useAmbassadorSales(startDate: string, endDate: string) {
  return useQuery<AmbassadorsResponse, Error>({
    queryKey: ["/referral/ambassadors/sales", startDate, endDate],
    queryFn: () => api.getAmbassadorSales(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}
