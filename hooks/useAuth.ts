"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuthStore } from "../store/authStore";
import { setAuthCookies, clearAuthCookies } from "../lib/authCookies";
import type { AuthUser } from "../store/authStore";
import type { RegisterPayload } from "../components/auth/RegisterForm";

export function useAuth() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);

  const isAuthenticated = Boolean(user && token);

  const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const http = useMemo(() => axios.create({ baseURL }), [baseURL]);

  const login = async (email: string, password: string) => {
    const loginRes = await http.post("/api/auth/login", { email, password });
    const access_token: string | undefined = loginRes.data?.access_token;
    if (!access_token) throw new Error("Login failed: missing access token");

    const meRes = await http.get("/api/auth/me", {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const meUser: AuthUser = meRes.data;
    useAuthStore.getState().setUser(meUser, access_token);
    if (meUser.role === "mentor" || meUser.role === "student") {
      setAuthCookies(access_token, meUser.role);
    }
  };

  const register = async (data: RegisterPayload) => {
    await http.post("/api/auth/register", data);
  };

  const logout = () => {
    useAuthStore.getState().clearAuth();
    if (typeof window !== "undefined") {
      clearAuthCookies();
      window.location.href = "/";
    } else {
      router.push("/");
    }
  };

  return { user, isAuthenticated, login, register, logout };
}

