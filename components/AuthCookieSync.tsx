"use client";

import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { setAuthCookies } from "../lib/authCookies";

/** Keeps `mentora_role` + `token` cookies in sync with Zustand (e.g. after persist rehydrate). */
export function AuthCookieSync() {
  const token = useAuthStore((s) => s.token);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (token && (role === "mentor" || role === "student")) {
      setAuthCookies(token, role);
    }
  }, [token, role]);

  return null;
}
