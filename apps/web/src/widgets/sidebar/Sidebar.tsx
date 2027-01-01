import { NavLink } from 'react-router'
import { LogoutButton } from '@/features/auth/components/LogoutButton'

const navigation = [
  { name: 'My Tickets', path: '/tickets' },
  { name: 'Create Ticket', path: '/tickets/new' },
  { name: 'Ticket Queue', path: '/queue' },
  { name: 'Dashboard', path: '/dashboard' },
]

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r bg-white">
      <div className="flex h-16 items-center border-b px-6">
        <span className="text-xl font-bold tracking-tight">HelpDesk</span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu
        </p>

        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-4">
        <LogoutButton />
      </div>
    </aside>
  )
}