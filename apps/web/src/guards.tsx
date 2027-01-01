import { Navigate, Outlet } from "react-router";
import { useMe } from "@/features/auth/hooks/useMe";
import type { UserRole } from "@/features/auth/types";

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { data: user, isPending, refetch } = useMe();

  if (isPending) return <p className="p-8">Loading...</p>;
  if (user === undefined)
    return (
      <button className="p-8" onClick={() => refetch()}>
        No connection. Retry
      </button>
    );
  if (user === null) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return <p className="p-8">Forbidden</p>;
  return <Outlet />;
}

export function GuestRoute() {
  const { data: user, isPending } = useMe();

  if (isPending) return <p className="p-8">Loading...</p>;
  return user ? <Navigate to="/tickets" replace /> : <Outlet />;
}