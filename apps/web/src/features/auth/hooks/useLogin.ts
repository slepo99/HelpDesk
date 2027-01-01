import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getMe, login } from "../api";
import type { IUserLogin } from "../types";
import { ME_KEY } from "./useMe";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: IUserLogin) => {
      await login(data);
      return getMe();
    },
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  });
}