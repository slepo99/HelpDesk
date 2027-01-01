import { Outlet } from 'react-router'
import { Sidebar } from '@/widgets/sidebar/Sidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Sidebar />

      <div className="pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-white px-8">
          <h1 className="text-sm font-medium text-gray-500">
            Support Center
          </h1>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">User</span>
            <div className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              U
            </div>
          </div>
        </header>

        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}