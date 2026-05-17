import { QueryClient } from "@tanstack/react-query";
import { BASE_URL } from "@/services/api";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const errorMessage =
      errorData?.message ||
      errorData?.error ||
      `HTTP error! status: ${res.status}`;

    throw new Error(errorMessage);
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const headers = {
    "Content-Type": "application/json",
    abidoshaker: "secret",
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });

  await throwIfResNotOk(response);

  return response.json();
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30 * 1000,
    },
  },
});
