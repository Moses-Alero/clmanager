import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { queryClient } from "@/lib/queryClient";
import type {
  AmbassadorResponse,
  AmbassadorsResponse,
  CreateAmbassadorRequest,
  GenericSuccessResponse,
  UpdateAmbassadorStatusRequest,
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

export function useUpdateAmbassadorStatus() {
  return useMutation<
    AmbassadorResponse,
    Error,
    { code: string; data: UpdateAmbassadorStatusRequest }
  >({
    mutationFn: ({ code, data }) => api.updateAmbassadorStatus(code, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/referral"] });
      queryClient.invalidateQueries({ queryKey: ["/referral/ambassadors/sales"] });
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
