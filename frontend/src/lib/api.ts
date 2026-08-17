/**
 * Typed wrapper around fetch for calling the FastAPI backend.
 *
 * The backend trusts the X-User-Id header set here. These helpers are
 * ONLY called from Next.js Route Handlers (server-side), which first
 * verify the Auth.js session — so the user ID has already been
 * authenticated before it ever reaches FastAPI.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface BackendFetchOptions extends Omit<RequestInit, "headers"> {
  userId: string;
  headers?: Record<string, string>;
}

export async function backendFetch<T>(
  path: string,
  { userId, headers = {}, ...rest }: BackendFetchOptions
): Promise<{ data: T | null; error: string | null; status: number }> {
  const url = `${BASE}${path}`;

  try {
    const res = await fetch(url, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": userId,
        ...headers,
      },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      return {
        data: null,
        error: body?.detail ?? `Backend returned ${res.status}`,
        status: res.status,
      };
    }

    // 204 No Content
    if (res.status === 204) return { data: null, error: null, status: 204 };

    const data: T = await res.json();
    return { data, error: null, status: res.status };
  } catch (err) {
    return { data: null, error: String(err), status: 0 };
  }
}
