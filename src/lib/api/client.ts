import type { APIError } from "./types";

const REQUEST_TIMEOUT_MS = 20_000;

const API_ORIGIN = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

/* In the browser, call our own origin and let the Next rewrites in
   next.config.ts proxy through to Django. That keeps the session and csrftoken
   cookies first-party however the app is reached (localhost, a LAN IP, a
   tunnel) -- exactly what Django's CSRF check requires. Addressing the backend
   host directly makes those cookies belong to that other host, so the browser
   never sends them and Django answers "CSRF cookie not set". On the server
   there is no origin to inherit, so talk to the backend directly. */
function baseUrl(): string {
  return typeof window === "undefined" ? API_ORIGIN : window.location.origin;
}

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/csrftoken=([^;]+)/);
  return match ? match[1] : null;
}

/* Django sets the csrftoken cookie on a GET, but /auth/login and /auth/signup
   POST before the app has made any GET, so the cookie does not exist yet and
   Django rejects the request with "CSRF cookie not set". Prime it from
   allauth's config endpoint, which is safe, unauthenticated and sets the
   cookie. The in-flight promise is shared so parallel requests prime once. */
const CSRF_PRIME_PATH = "/_allauth/browser/v1/config";
let csrfPriming: Promise<void> | null = null;

async function ensureCsrfToken(): Promise<string | null> {
  const existing = getCsrfToken();
  if (existing) return existing;

  if (!csrfPriming) {
    csrfPriming = fetch(new URL(CSRF_PRIME_PATH, baseUrl()).toString(), {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
      .then(() => undefined)
      .catch(() => undefined)
      .finally(() => {
        csrfPriming = null;
      });
  }

  await csrfPriming;
  return getCsrfToken();
}

export class ApiResponseError extends Error {
  constructor(
    public status: number,
    public body: APIError,
  ) {
    super(body.error.message);
    this.name = "ApiResponseError";
  }

  get code() {
    return this.body.error.code;
  }

  get fields() {
    return this.body.error.fields;
  }

  get requestId() {
    return this.body.request_id;
  }
}

async function request<T>(
  method: string,
  path: string,
  options: {
    body?: unknown;
    params?: Record<string, string>;
    headers?: Record<string, string>;
    formData?: FormData;
  } = {},
): Promise<T> {
  // Most endpoints live under /api/v1. The allauth headless API is mounted at
  // the site root (/_allauth/...), so it must not take the /api/v1 prefix.
  const url = new URL(
    path.startsWith("/_allauth") ? path : `/api/v1${path}`,
    baseUrl(),
  );
  if (options.params) {
    Object.entries(options.params).forEach(([k, v]) =>
      url.searchParams.set(k, v),
    );
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };

  if (method !== "GET") {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers["X-CSRFToken"] = csrfToken;
    }
  }

  let bodyContent: BodyInit | undefined;
  if (options.formData) {
    bodyContent = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    bodyContent = JSON.stringify(options.body);
  }

  /* Without a deadline a request to an unreachable API never settles, and
     every caller stays in its loading state indefinitely -- the header, for
     instance, sits on its skeleton forever. Fail after 20s instead. */
  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      body: bodyContent,
      credentials: "include",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    const timedOut = cause instanceof DOMException && cause.name === "TimeoutError";
    throw new ApiResponseError(0, {
      error: {
        code: timedOut ? "timeout" : "network_error",
        message: timedOut
          ? "The server took too long to respond. Please try again."
          : "Could not reach the server. Check your connection.",
        fields: {},
      },
      request_id: "",
    } as APIError);
  }

  if (res.status === 204) return undefined as T;

  const data = await res.json();

  /* allauth's headless API uses 401 to mean "not authenticated yet", which is
     a legitimate state rather than a failure. A signup under mandatory email
     verification answers 401 with a pending `verify_email` flow -- the account
     WAS created. Treating that as an error made a successful signup show
     "Something went wrong". Only 4xx/5xx other than 401 are real errors here. */
  const isAllauth = path.startsWith("/_allauth");
  if (isAllauth && (res.ok || res.status === 401)) {
    return data as T;
  }

  if (!res.ok) {
    throw new ApiResponseError(res.status, toApiError(data, res.status));
  }

  return data as T;
}

/* Normalise an error body into the shape ApiResponseError expects.
   CUTORA's DRF handler returns {error:{code,message,fields}, request_id};
   allauth returns {status, errors:[{message,code,param}]}. Reading
   `body.error.message` blindly on the latter threw a TypeError inside the
   constructor, which surfaced as the generic "Something went wrong". */
function toApiError(body: unknown, status: number): APIError {
  const b = (body ?? {}) as Record<string, unknown>;

  if (b.error && typeof b.error === "object") {
    return body as APIError;
  }

  const errors = Array.isArray(b.errors) ? (b.errors as Record<string, unknown>[]) : [];
  const fields: Record<string, string[]> = {};
  for (const e of errors) {
    const param = typeof e.param === "string" ? e.param : "__all__";
    const message = typeof e.message === "string" ? e.message : "Invalid value";
    (fields[param] ||= []).push(message);
  }

  const first = errors[0];
  return {
    error: {
      code: (first && typeof first.code === "string" ? first.code : `http_${status}`),
      message:
        (first && typeof first.message === "string" && first.message) ||
        `Request failed with status ${status}`,
      fields,
    },
    request_id: typeof b.request_id === "string" ? b.request_id : "",
  } as APIError;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string>) =>
    request<T>("GET", path, { params }),
  post: <T>(path: string, body?: unknown) =>
    request<T>("POST", path, { body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>("PATCH", path, { body }),
  put: <T>(path: string, body?: unknown) =>
    request<T>("PUT", path, { body }),
  delete: <T>(path: string) => request<T>("DELETE", path),
  /** Multipart upload. `method` allows PUT where the endpoint expects it. */
  upload: <T>(path: string, formData: FormData, method: "POST" | "PUT" = "POST") =>
    request<T>(method, path, { formData }),
};
