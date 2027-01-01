import { useAuthStore } from '../store'
import { logout } from '../api'

export function LogoutButton() {
  const clearUser = useAuthStore((state) => state.logout)

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      clearUser()
    }
  }

  return (
    <button
      onClick={handleLogout}
      className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-100"
    >
      Sign Out
    </button>
  )
}