import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../api";
import { ME_KEY } from "./useMe";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== ME_KEY[0],
      });
    },
  });
}