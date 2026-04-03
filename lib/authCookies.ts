import { MENTORA_ROLE_COOKIE } from "./authConstants";

const cookieOpts = "path=/; max-age=604800; SameSite=Lax";

export function setAuthCookies(token: string, role: "mentor" | "student"): void {
  document.cookie = `token=${token}; ${cookieOpts}`;
  document.cookie = `${MENTORA_ROLE_COOKIE}=${role}; ${cookieOpts}`;
}

export function clearAuthCookies(): void {
  const expire = "path=/; max-age=0";
  document.cookie = `token=; ${expire}`;
  document.cookie = `${MENTORA_ROLE_COOKIE}=; ${expire}`;
}
