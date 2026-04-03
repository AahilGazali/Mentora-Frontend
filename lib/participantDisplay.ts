import type { SessionParticipant } from "../types";

export function participantDisplayName(p: SessionParticipant | null | undefined): string {
  if (!p) return "";
  const name = p.full_name?.trim();
  if (name) return name;
  return p.email?.trim() || "";
}
