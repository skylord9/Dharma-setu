/**
 * Unified HTTP client for the Dharma Setu frontend.
 *
 * Adds:
 *   - Automatic Bearer token injection (from currently logged-in user)
 *   - Configurable timeout via AbortController (default 15s)
 *   - Idempotent GET retry on transient network/5xx errors
 *   - Consistent error normalisation (throws ApiError with status + details)
 *   - Standard envelope unwrapping ({ success, data, error })
 *
 * The client is intentionally framework-free so it can be used directly from
 * services and from React components.
 */

const STORAGE_KEY = 'dharma-setu-user';
const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_RETRY = { attempts: 2, baseDelayMs: 400 };

export class ApiError extends Error {
    status: number;
    details: unknown;
    code?: string;
    constructor(message: string, status: number, details?: unknown, code?: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
        this.code = code;
    }
}

interface RequestOptions extends Omit<RequestInit, 'body' | 'signal'> {
    body?: unknown;
    timeoutMs?: number;
    retry?: { attempts: number; baseDelayMs: number };
    auth?: 'auto' | 'required' | 'none';
    token?: string;
    rawResponse?: boolean;
    signal?: AbortSignal;
}

const isPlainObject = (val: unknown): val is Record<string, unknown> =>
    !!val && typeof val === 'object' && !Array.isArray(val);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const readStoredToken = (): string | null => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return typeof parsed?.token === 'string' && parsed.token.length > 0 ? parsed.token : null;
    } catch {
        return null;
    }
};

const readCookie = (name: string): string | null => {
    try {
        if (typeof document === 'undefined' || !document.cookie) return null;
        const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
        return match ? decodeURIComponent(match[1]) : null;
    } catch {
        return null;
    }
};

const buildHeaders = (
    init: RequestInit['headers'],
    body: unknown,
    auth: RequestOptions['auth'],
    explicitToken?: string
): Headers => {
    const headers = new Headers(init || {});

    if (body !== undefined && !(body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (auth !== 'none') {
        const token = explicitToken ?? readStoredToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        } else if (auth === 'required') {
            throw new ApiError('Authentication required', 401);
        }
    }

    // Attach CSRF token automatically if present in browser cookies
    if (!headers.has('X-CSRF-Token')) {
        const csrfToken = readCookie('csrf-token');
        if (csrfToken) {
            headers.set('X-CSRF-Token', csrfToken);
        }
    }

    return headers;
};

const isRetryableError = (err: unknown): boolean => {
    if (err instanceof ApiError) {
        if (err.status >= 500 && err.status < 600) return true;
        if (err.status === 408 || err.status === 429) return true;
        return false;
    }
    return true; // Network / abort errors are transient by default
};

async function performRequest<T>(
    url: string,
    method: string,
    options: RequestOptions
): Promise<T> {
    const {
        body,
        timeoutMs = DEFAULT_TIMEOUT_MS,
        retry = method.toUpperCase() === 'GET' ? DEFAULT_RETRY : { attempts: 1, baseDelayMs: 0 },
        auth = 'auto',
        token,
        rawResponse,
        signal: externalSignal,
        ...rest
    } = options;

    const headers = buildHeaders(rest.headers, body, auth, token);

    let lastError: unknown;
    for (let attempt = 0; attempt < retry.attempts; attempt++) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

        // Compose external signal with our own
        if (externalSignal) {
            if (externalSignal.aborted) controller.abort();
            else externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
        }

        try {
            const response = await fetch(url, {
                ...rest,
                method,
                headers,
                signal: controller.signal,
                body:
                    body === undefined
                        ? undefined
                        : body instanceof FormData
                            ? body
                            : typeof body === 'string'
                                ? body
                                : JSON.stringify(body),
            });

            window.clearTimeout(timeoutId);

            if (rawResponse) {
                if (!response.ok) {
                    throw new ApiError(`Request failed with ${response.status}`, response.status);
                }
                return response as unknown as T;
            }

            // Try to parse JSON response (some endpoints may not be JSON)
            const contentType = response.headers.get('content-type') || '';
            const isJson = contentType.includes('application/json');
            const payload: any = isJson ? await response.json().catch(() => null) : await response.text();

            if (!response.ok) {
                const message =
                    isPlainObject(payload) && typeof (payload as any).error === 'string'
                        ? (payload as any).error
                        : `Request failed with ${response.status}`;
                const detail = isPlainObject(payload) ? (payload as any).details : undefined;
                throw new ApiError(message, response.status, detail);
            }

            if (options.rawResponse) {
                return payload as T;
            }

            // Unwrap standard envelope { success, data, error }
            if (isPlainObject(payload) && Object.prototype.hasOwnProperty.call(payload, 'success')) {
                if ((payload as any).success === false) {
                    throw new ApiError(
                        (payload as any).error || 'Request failed',
                        response.status,
                        (payload as any).details
                    );
                }
                return ((payload as any).data !== undefined ? (payload as any).data : payload) as T;
            }

            return payload as T;
        } catch (err) {
            window.clearTimeout(timeoutId);
            lastError = err;

            // Map AbortError -> timeout-friendly ApiError
            if (err && (err as any).name === 'AbortError') {
                lastError = new ApiError('Request timed out', 408);
            }

            if (attempt < retry.attempts - 1 && isRetryableError(lastError)) {
                await sleep(retry.baseDelayMs * Math.pow(2, attempt));
                continue;
            }
            throw lastError;
        }
    }

    throw lastError;
}

export const httpClient = {
    get: <T>(url: string, options: RequestOptions = {}) => performRequest<T>(url, 'GET', options),
    post: <T>(url: string, body?: unknown, options: RequestOptions = {}) =>
        performRequest<T>(url, 'POST', { ...options, body }),
    put: <T>(url: string, body?: unknown, options: RequestOptions = {}) =>
        performRequest<T>(url, 'PUT', { ...options, body }),
    patch: <T>(url: string, body?: unknown, options: RequestOptions = {}) =>
        performRequest<T>(url, 'PATCH', { ...options, body }),
    delete: <T>(url: string, options: RequestOptions = {}) =>
        performRequest<T>(url, 'DELETE', options),
};

/**
 * Convenience helper: extract a user-friendly error message from any thrown
 * error (ApiError, generic Error, or unknown).
 */
export const formatError = (err: unknown, fallback = 'Something went wrong. Please try again.'): string => {
    if (err instanceof ApiError) return err.message;
    if (err instanceof Error) return err.message;
    if (typeof err === 'string') return err;
    return fallback;
};
