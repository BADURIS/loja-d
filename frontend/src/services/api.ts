import axios from "axios";
import { useAuthStore } from "../stores/useAuthStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Necessário para cookies HTTP-Only de refresh token
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de requisições para anexar o token JWT de acesso
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de respostas para lidar com expiração do token (status 401)
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Se receber 401 e não for uma tentativa repetida de refresh
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== "/api/auth/refresh"
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const currentToken = useAuthStore.getState().token;
        const refreshToken = useAuthStore.getState().refreshToken;

        // Chama o endpoint de Refresh Token do backend
        const response = await axios.post(
          `${API_URL}/api/auth/refresh`,
          {
            accessToken: currentToken,
            refreshToken: refreshToken,
          },
          { withCredentials: true }
        );

        const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;

        // Atualiza a store do Zustand
        useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, useAuthStore.getState().user);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Em caso de erro no refresh, desloga o usuário do Zustand
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Erros padronizados
    const apiError = {
      error: true,
      message: error.response?.data?.message || "Ocorreu um erro inesperado. Tente novamente.",
      code: error.response?.data?.code || "UNEXPECTED_ERROR",
      status: error.response?.status,
    };

    return Promise.reject(apiError);
  }
);
