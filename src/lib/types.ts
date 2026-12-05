export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  notifyOnStreak: boolean;
  streakCount: number;
  streakThrough: string;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };
