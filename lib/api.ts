"use client";

import axios, { type AxiosError, type AxiosHeaders, type AxiosRequestHeaders } from "axios";
import { useAuthStore } from "../store/authStore";
import { clearAuthCookies } from "./authCookies";
import { getApiErrorMessage } from "./apiErrorMessage";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const api = axios.create({
  baseURL
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    const headers = config.headers as AxiosRequestHeaders | AxiosHeaders | undefined;
    if (headers && typeof (headers as AxiosHeaders).set === "function") {
      (headers as AxiosHeaders).set("Authorization", `Bearer ${token}`);
    } else {
      config.headers = {
        ...(headers ?? {}),
        Authorization: `Bearer ${token}`
      } as AxiosRequestHeaders;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const friendly = getApiErrorMessage(err);
    err.message = friendly;

    const status = err.response?.status;
    const url = err.config?.url ?? "";
    const isAuthRoute = url.includes("/auth/login") || url.includes("/auth/register");

    if (status === 401 && !isAuthRoute) {
      useAuthStore.getState().clearAuth();
      if (typeof window !== "undefined") {
        clearAuthCookies();
        window.location.href = "/login";
      }
    }

    return Promise.reject(err);
  }
);

