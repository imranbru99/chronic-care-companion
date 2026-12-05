export const PERMISSIONS = [
  {
    key: "conditions.read.own",
    name: "Read own conditions",
    description: "View condition names the signed-in person typed.",
  },
  {
    key: "conditions.write.own",
    name: "Edit own conditions",
    description: "Add, update, and remove the signed-in person condition names.",
  },
  {
    key: "conditions.read.all",
    name: "Read every condition",
    description: "View condition names for every person on this install.",
  },
  {
    key: "conditions.write.all",
    name: "Edit every condition",
    description: "Add, update, and remove condition names for any person.",
  },
  {
    key: "checkins.read.own",
    name: "Read own check-ins",
    description: "View the signed-in person daily energy and notes.",
  },
  {
    key: "checkins.write.own",
    name: "Edit own check-ins",
    description: "Add, update, and remove the signed-in person check-ins.",
  },
  {
    key: "checkins.read.all",
    name: "Read every check-in",
    description: "View check-ins for every person on this install.",
  },
  {
    key: "checkins.write.all",
    name: "Edit every check-in",
    description: "Add, update, and remove check-ins for any person.",
  },
  {
    key: "appointments.read.own",
    name: "Read own appointments",
    description: "View appointment dates the signed-in person saved.",
  },
  {
    key: "appointments.write.own",
    name: "Edit own appointments",
    description: "Add, update, and remove the signed-in person appointment dates.",
  },
  {
    key: "appointments.read.all",
    name: "Read every appointment",
    description: "View appointment dates for every person on this install.",
  },
  {
    key: "appointments.write.all",
    name: "Edit every appointment",
    description: "Add, update, and remove appointment dates for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and role assignment.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its log. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the STREAK_COUNT queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due STREAK_COUNT jobs and enqueue a count.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the streakEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.data",
    name: "Export the install",
    description: "Download a CSV of every person check-ins and appointments.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "conditions.read.own",
  "conditions.write.own",
  "checkins.read.own",
  "checkins.write.own",
  "appointments.read.own",
  "appointments.write.own",
];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
