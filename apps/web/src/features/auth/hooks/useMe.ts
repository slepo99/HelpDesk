import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/shared/api/client";
import { getMe } from "../api";

export const ME_KEY = ["me"];

async function fetchMe() {
  try {
    return await getMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: Infinity,
    retry: false,
  });
}