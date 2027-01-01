export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let refreshing: Promise<boolean> | null = null;

function refresh() {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const NO_REFRESH = ["/auth/login", "/auth/register"];

let onSessionExpired = () => {};

export function setOnSessionExpired(handler: () => void) {
  onSessionExpired = handler;
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (typeof init.body === "string")
    headers.set("Content-Type", "application/json");

  const request = () => fetch(`/api${path}`, { ...init, headers });

  let res = await request();
  if (res.status === 401 && !NO_REFRESH.includes(path) && (await refresh())) {
    res = await request();
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    if (res.status === 401 && !NO_REFRESH.includes(path)) {
      onSessionExpired();
    }
    const message = [data?.message].flat().join(", ") || res.statusText;
    throw new ApiError(res.status, message);
  }
  return data as T;
}
