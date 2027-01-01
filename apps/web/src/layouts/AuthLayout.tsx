import { Outlet } from 'react-router'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">HelpDesk</h1>
          <p className="mt-2 text-sm text-gray-500">
            Customer Support Portal
          </p>
        </div>

        <Outlet />
      </div>
    </div>
  )
}