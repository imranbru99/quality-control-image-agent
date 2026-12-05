export const PERMISSIONS = [
  {
    key: "lots.read.own",
    name: "Read own lots",
    description: "View lots, checks, photo records, and results filed by the signed-in inspector.",
  },
  {
    key: "lots.write.own",
    name: "Edit own lots",
    description: "Open lots and edit the checklist and photo records owned by the signed-in inspector.",
  },
  {
    key: "lots.read.all",
    name: "Read all lots",
    description: "View every lot on the lane.",
  },
  {
    key: "lots.write.all",
    name: "Edit all lots",
    description: "Open, update, and delete lots for any inspector.",
  },
  {
    key: "lots.decide",
    name: "Queue a decision",
    description: "Enqueue a LOT_DECIDE job for a lot this account can read.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the user directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update user accounts. Cannot delete users.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove user accounts. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the LOT_DECIDE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs and enqueue lot decisions.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change plant settings and the inspectEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, testimonials, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.lots",
    name: "Export lots",
    description: "Download the lot register as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["lots.read.own", "lots.write.own", "lots.decide"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isStaffRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
