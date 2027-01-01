import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import { ME_KEY } from "@/features/auth/hooks/useMe";
import { setOnSessionExpired } from "@/shared/api/client";
import { queryClient } from "@/shared/lib/queryClient";
import { router } from "./router";

setOnSessionExpired(() => queryClient.setQueryData(ME_KEY, null));

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}