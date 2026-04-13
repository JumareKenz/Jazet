import axios, { AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-refresh on 401
let isRefreshing = false;
type QueueItem = { resolve: (v: unknown) => void; reject: (e: unknown) => void };
let failedQueue: QueueItem[] = [];

function processQueue(error: unknown) {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(null)));
  failedQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((e) => Promise.reject(e));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh');
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        // Redirect to login on refresh failure
        if (typeof window !== 'undefined') window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ─── Typed API methods ────────────────────────────────────────────────────────

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  loyaltyPoints: number;
  loyaltyTier: string;
  avatarUrl?: string | null;
}

export const authApi = {
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => api.post<{ data: { user: User; _devOtp?: string } }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ data: { user: User } }>('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get<{ data: { user: User } }>('/auth/me'),

  verifyOtp: (data: {
    target: string;
    code: string;
    purpose: 'VERIFY_EMAIL' | 'VERIFY_PHONE' | 'RESET_PASSWORD';
  }) => api.post<{ data: { resetToken?: string; message?: string } }>('/auth/verify-otp', data),

  forgotPassword: (email: string) =>
    api.post<{ data: { message: string; _devOtp?: string } }>('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; password: string }) =>
    api.post('/auth/reset-password', data),
};

export function getApiError(err: unknown): string {
  if (err instanceof AxiosError) {
    return (
      (err.response?.data as { error?: { message?: string } })?.error?.message ??
      err.message ??
      'Something went wrong.'
    );
  }
  if (err instanceof Error) return err.message;
  return 'Something went wrong.';
}
