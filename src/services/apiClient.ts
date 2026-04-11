import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import * as SecureStore from 'expo-secure-store';
import env from '../config/env';

const TOKEN_KEY = `tenant-${env.TENANT_KEY}-token`;
const REFRESH_TOKEN_KEY = `tenant-${env.TENANT_KEY}-refresh-token`;

export class ApiError extends Error {
  status: number;
  code: string;
  data: unknown;

  constructor(message: string, status: number, code: string = 'UNKNOWN', data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get isValidationError() {
    return this.status === 422;
  }

  get isServerError() {
    return this.status >= 500;
  }
}

class ApiClient {
  private instance: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.instance = axios.create({
      baseURL: env.API_BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'x-tenant-key': env.TENANT_KEY,
      },
    });

    this.setupRequestInterceptor();
    this.setupResponseInterceptor();
  }

  private setupRequestInterceptor() {
    this.instance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        try {
          const token = await SecureStore.getItemAsync(TOKEN_KEY);
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch {
          // SecureStore not available (e.g., web) — skip
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach((promise) => {
      if (error) {
        promise.reject(error);
      } else {
        promise.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private setupResponseInterceptor() {
    this.instance.interceptors.response.use(
      (response) => {
        // Unwrap { success, message, data } envelope from API
        const body = response.data;
        if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
          response.data = body.data;
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return this.instance(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
            if (!refreshToken) {
              throw new Error('No refresh token');
            }

            const { data } = await axios.post(`${env.API_BASE_URL}/api/auth/refresh`, {
              refreshToken,
              tenantKey: env.TENANT_KEY,
            });

            await SecureStore.setItemAsync(TOKEN_KEY, data.token);
            await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refreshToken);

            this.processQueue(null, data.token);

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${data.token}`;
            }
            return this.instance(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            try {
              await SecureStore.deleteItemAsync(TOKEN_KEY);
              await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
            } catch {}
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private normalizeError(error: unknown): ApiError {
    if (error instanceof ApiError) return error;

    if (axios.isAxiosError(error)) {
      const response = error.response;
      const body = response?.data;
      // Handle { success, message, data } error envelope
      const message =
        body?.message || error.message || 'Something went wrong';
      const status = response?.status || 0;
      const code = body?.code || 'NETWORK_ERROR';
      return new ApiError(message, status, code, body?.data ?? body);
    }

    if (error instanceof Error) {
      return new ApiError(error.message, 0, 'UNKNOWN');
    }

    return new ApiError('An unexpected error occurred', 0, 'UNKNOWN');
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const { data } = await this.instance.get<T>(url, config);
      return data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const { data } = await this.instance.post<T>(url, body, config);
      return data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async put<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const { data } = await this.instance.put<T>(url, body, config);
      return data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const { data } = await this.instance.patch<T>(url, body, config);
      return data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const { data } = await this.instance.delete<T>(url, config);
      return data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }
}

const apiClient = new ApiClient();
export default apiClient;
