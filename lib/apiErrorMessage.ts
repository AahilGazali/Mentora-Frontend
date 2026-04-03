import { isAxiosError, type AxiosError } from "axios";

type ErrorBody = {
  error?: string;
  message?: string;
};

/** True when Axios leaves the default useless message instead of a real reason. */
function isGenericAxiosMessage(msg: string): boolean {
  const t = msg.trim();
  return /^Request failed with status code \d+$/i.test(t) || t === "Network Error";
}

function isTechnicalLeak(msg: string): boolean {
  const m = msg.toLowerCase();
  return m.includes("pgrst") || m.includes("json object") || m.includes("rows returned");
}

function pickBodyMessage(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as ErrorBody;
  if (typeof d.error === "string" && d.error.trim()) return d.error.trim();
  if (typeof d.message === "string" && d.message.trim()) return d.message.trim();
  return undefined;
}

/**
 * Maps API failures (Axios or thrown Error) to short, user-facing copy.
 * Avoids raw strings like "Request failed with status code 401".
 */
export function getApiErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    const ax = err as AxiosError<ErrorBody>;
    const status = ax.response?.status;
    const url = ax.config?.url ?? "";
    const bodyMsg = pickBodyMessage(ax.response?.data);

    if (!ax.response) {
      return "Can't reach the server. Check your connection and try again.";
    }

    // Prefer a real server message when it is safe to show
    if (bodyMsg && !isTechnicalLeak(bodyMsg) && bodyMsg !== "Unauthorized") {
      return bodyMsg;
    }

    if (status === 401) {
      if (url.includes("/auth/login")) {
        return bodyMsg && !isGenericAxiosMessage(bodyMsg) && bodyMsg !== "Unauthorized"
          ? bodyMsg
          : "Invalid email or password.";
      }
      if (url.includes("/auth/register")) {
        return bodyMsg && bodyMsg !== "Unauthorized" ? bodyMsg : "Could not create an account. Please check your details.";
      }
      return "Your session expired. Please sign in again.";
    }

    if (status === 403) {
      return bodyMsg && bodyMsg !== "Forbidden" ? bodyMsg : "You don't have permission to do that.";
    }

    if (status === 404) {
      return bodyMsg ?? "We couldn't find what you asked for.";
    }

    if (status === 409) {
      return bodyMsg ?? "This action conflicts with existing data.";
    }

    if (status === 422) {
      return bodyMsg ?? "Invalid data. Please check your input.";
    }

    if (status === 429) {
      return "Too many requests. Try again in a moment.";
    }

    if (status === 503) {
      return bodyMsg ?? "The service is temporarily unavailable. Try again shortly.";
    }

    if (status !== undefined && status >= 500) {
      return bodyMsg ?? "Something went wrong on our side. Please try again later.";
    }

    if (bodyMsg) {
      return isTechnicalLeak(bodyMsg) ? "Something went wrong. Please try again." : bodyMsg;
    }
  }

  if (err instanceof Error && err.message && !isGenericAxiosMessage(err.message)) {
    return err.message;
  }

  return "Something went wrong. Please try again.";
}
