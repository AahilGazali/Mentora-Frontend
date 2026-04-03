import { getApiErrorMessage } from "./apiErrorMessage";

function mapSupabaseAuthMessage(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("over_email_send_rate")) {
    return "Too many reset emails were sent from here. Please wait a few minutes, then try again.";
  }
  if (lower.includes("invalid") && lower.includes("email")) {
    return "That email address does not look valid. Check for typos and try again.";
  }
  return raw;
}

/** Supabase Auth and other non-Axios errors from password reset / auth helpers */
export function getAuthErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string") {
    const m = (err as { message: string }).message.trim();
    if (m && !/^Request failed with status code \d+$/i.test(m)) {
      return mapSupabaseAuthMessage(m);
    }
  }
  return getApiErrorMessage(err);
}
