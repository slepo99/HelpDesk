import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { RouterProvider } from "react-router/dom";
import { getMe } from "@/features/auth/api";
import { useAuthStore } from "@/features/auth/store";
import { router } from "./router";

const queryClient = new QueryClient();

export default function App() {
  
  const setUser = useAuthStore((s) => s.setUser);
  const setIsReady = useAuthStore((s) => s.setIsReady)
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const user = await getMe();
        setUser(user);
      } catch {
        setUser(null);
      } finally {
        setIsReady(true);
      }
    };

    fetchMe();
  }, [setUser]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
