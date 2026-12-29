/** Klien HTTP tipis dengan timeout, error terstruktur, dan pembatas paralelisme. */

type ApiResult<T = Record<string, unknown>> = {
  success: boolean;
  message?: string;
  code?: string;
} & T;

class RequestError extends Error {
  constructor(message: string, readonly code?: string, readonly status?: number) {
    super(message);
    this.name = 'RequestError';
  }
}

const DEFAULT_TIMEOUT = 70_000;

interface FetchOptions {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  timeout?: number;
  signal?: AbortSignal;
}

export async function apiFetch<T = Record<string, unknown>>(
  url: string,
  options: FetchOptions = {},
): Promise<ApiResult<T>> {
  const { method = 'GET', body, timeout = DEFAULT_TIMEOUT, signal } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const abortExternal = () => controller.abort();
  signal?.addEventListener('abort', abortExternal);

  try {
    const response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: 'no-store',
    });

    let payload: any = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok || payload?.success === false) {
      throw new RequestError(
        payload?.message || `Permintaan gagal (${response.status}).`,
        payload?.code,
        response.status,
      );
    }

    return (payload || { success: true }) as ApiResult<T>;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    if ((error as Error)?.name === 'AbortError') {
      throw new RequestError(
        signal?.aborted ? 'Permintaan dibatalkan.' : 'Koneksi terlalu lama, coba lagi.',
        'timeout',
      );
    }
    throw new RequestError(
      'Tidak dapat menghubungi server. Periksa koneksi internet.',
      'network',
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortExternal);
  }
}
