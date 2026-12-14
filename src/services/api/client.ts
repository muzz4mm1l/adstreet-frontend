import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

const DEFAULT_TIMEOUT_MS = 15000;
const AUTH_TOKEN_KEY = 'auth_token';

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  timeoutMs?: number;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  endpoint: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal: externalSignal, headers: customHeaders, ...rest } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiError(0, 'Request was cancelled');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY).catch(() => null);
    const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${normalizedPath}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(customHeaders as Record<string, string> | undefined),
    };

    const response = await fetch(url, {
      ...rest,
      method,
      headers,
      credentials: rest.credentials ?? 'include',
      signal: controller.signal,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        payload?.error?.message ||
        payload?.message ||
        `Request failed with status ${response.status}`;
      throw new ApiError(response.status, message, payload);
    }

    return {
      data: payload as T,
      status: response.status,
    };
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      const message = externalSignal?.aborted
        ? 'Request was cancelled'
        : `Request timed out after ${timeoutMs}ms. Check that your device is on the same Wi-Fi network as ${API_BASE_URL}.`;
      throw new ApiError(0, message);
    }
    const message =
      error instanceof Error
        ? error.message
        : `Unable to reach ${API_BASE_URL}. Check your network connection.`;
    throw new ApiError(0, message, error);
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>('GET', endpoint, undefined, options),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', endpoint, body, options),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', endpoint, body, options),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', endpoint, body, options),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>('DELETE', endpoint, undefined, options),
};
