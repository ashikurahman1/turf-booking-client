// One small wrapper around fetch, so every call follows the same rules.
// The login token is in an httpOnly cookie: the browser sends it by itself, and
// no code here ever sees it.
type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

// A failed request. "fields" says which form fields the server refused, and why.
export class ApiError extends Error {
  constructor(
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, { method = "GET", body }: ApiOptions = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.message || "Something went wrong", json.fields);
  return json.data as T;
}
