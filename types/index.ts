export type User = {
  id: string;
  email: string;
  full_name: string | null;
  role: "mentor" | "student";
  avatar_url: string | null;
  created_at?: string;
};

/** Present on list responses when the API loads related users */
export type SessionParticipant = {
  id: string;
  email: string;
  full_name: string | null;
};

export type Session = {
  id: string;
  title: string;
  mentor_id: string | null;
  student_id: string | null;
  status: "waiting" | "active" | "ended";
  join_code: string;
  language: string;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  student?: SessionParticipant | null;
  mentor?: SessionParticipant | null;
};

export type Message = {
  id: string;
  session_id: string;
  sender_id: string;
  content: string;
  type: "text" | "system";
  created_at: string;
  sender?: User;
};

export type CodeSnapshot = {
  id: string;
  session_id: string;
  code: string;
  language: string;
  saved_by: string;
  created_at: string;
};

export type SnapshotListItem = CodeSnapshot & {
  session_title: string;
  join_code: string;
  partner_display_name: string;
  partner_role: "mentor" | "student";
  has_partner: boolean;
};

export type AuthResponse = {
  user: User;
  access_token: string;
};

export type StudentDashboardTab = "dashboard" | "sessions" | "profile" | "snapshots";

export type MentorDashboardTab = "dashboard" | "sessions" | "profile" | "snapshots";

