
import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosHeaders,
} from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const API_URL: string =
  (Constants.expoConfig as any)?.extra?.API_URL ||
  (Constants.manifest2 as any)?.extra?.API_URL ||
  'http://localhost:3000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

function setAuthHeader(headers: InternalAxiosRequestConfig['headers'], token: string) {
  if (!headers) return;
  if (headers instanceof AxiosHeaders) headers.set('Authorization', `Bearer ${token}`);
  else (headers as any).Authorization = `Bearer ${token}`;
}

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) setAuthHeader(config.headers, token);
    } catch {}
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (!error.response) return Promise.reject(new Error(error.message || 'Network error'));
    if (error.response.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = True as any;
      try {
        const refreshToken = await SecureStore.getItemAsync('refresh_token');
        if (refreshToken) {
          const refreshRes = await api.post('/auth/refresh', { refreshToken });
          const token = (refreshRes.data as { token: string })?.token;
          if (token) {
            await SecureStore.setItemAsync('auth_token', token);
            setAuthHeader(originalRequest.headers, token);
            return api(originalRequest);
          }
        }
      } catch {}
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('refresh_token');
    }
    const message = (error.response.data as { message?: string })?.message || error.message || 'Unexpected error';
    return Promise.reject(new Error(message));
  }
);

export async function apiRequest<T>(method: 'get' | 'post' | 'put' | 'patch' | 'delete', url: string, data?: unknown, config?: InternalAxiosRequestConfig): Promise<T> {
  const response = await api({ method, url, data, ...config });
  return response.data as T;
}

export const apiGet = <T>(url: string, config?: InternalAxiosRequestConfig) => apiRequest<T>('get', url, undefined, config);
export const apiPost = <T>(url: string, data?: unknown, config?: InternalAxiosRequestConfig) => apiRequest<T>('post', url, data, config);
export const apiPut = <T>(url: string, data?: unknown, config?: InternalAxiosRequestConfig) => apiRequest<T>('put', url, data, config);
export const apiPatch = <T>(url: string, data?: unknown, config?: InternalAxiosRequestConfig) => apiRequest<T>('patch', url, data, config);
export const apiDelete = <T>(url: string, config?: InternalAxiosRequestConfig) => apiRequest<T>('delete', url, undefined, config);

export default api;
