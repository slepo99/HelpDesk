import { Navigate, Outlet } from 'react-router'
import type { UserRole } from '@/features/auth/types'
import { useAuthStore } from '@/features/auth/store'

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { user, isReady } = useAuthStore()

  if (!isReady) return <p className="p-8">Loading...</p>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <p className="p-8">Forbidden</p>
  return <Outlet />
}

export function GuestRoute() {
  const { user, isReady } = useAuthStore()

  if (!isReady) return <p className="p-8">Loading...</p>
  return user ? <Navigate to="/tickets" replace /> : <Outlet />
}