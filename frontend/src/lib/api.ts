const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
// Simplified auth: the backend falls back to the default learner if no header is sent.
const USER_ID = process.env.NEXT_PUBLIC_USER_ID;

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(USER_ID ? { "X-User-Id": USER_ID } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.detail ?? res.statusText, body.code);
  }
  return res.json() as Promise<T>;
}