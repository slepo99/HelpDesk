import { useLogout } from "../hooks/useLogout";

export function LogoutButton() {
  const { mutate, isPending } = useLogout();
  return (
    <button
      onClick={() => mutate()}
      disabled={isPending}
      className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-100"
    >
      Sign Out
    </button>
  );
}
