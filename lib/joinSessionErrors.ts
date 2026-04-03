import { isAxiosError } from "axios";
import { getApiErrorMessage } from "./apiErrorMessage";

/**
 * Maps join-session API failures to short, user-facing copy (not raw Axios status text).
 */
export function getJoinSessionErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    const status = err.response?.status;

    if (status === 404) {
      return "No session found with that join code. Double-check the code with your mentor.";
    }
    if (status === 400) {
      return "This session can't be joined right now. It may already be in progress or ended.";
    }
    if (status === 403) {
      return "You don't have permission to join this session.";
    }

    const data = err.response?.data as { error?: string } | undefined;
    if (data?.error && typeof data.error === "string") {
      const msg = data.error.trim();
      if (
        msg.includes("JSON object") ||
        msg.includes("rows returned") ||
        msg.includes("PGRST")
      ) {
        return "No session found with that join code. Double-check the code with your mentor.";
      }
      return msg;
    }
  }

  const generic = getApiErrorMessage(err);
  if (generic !== "Something went wrong. Please try again.") {
    return generic;
  }

  return "Couldn't join the session. Please try again.";
}
