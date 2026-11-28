import { User, UserRole } from "../types/interfaces";
import { UserRoles } from "../types/enums";

export const ALL_USER_ROLES: UserRole[] = Object.values(UserRoles);

/** Roles accepted by POST /users/admin/create */
export const ADMIN_CREATE_ROLES: UserRole[] = [
  UserRoles.ADMIN,
  UserRoles.MANAGER,
  UserRoles.SUPER_ADMIN,
];

export function getUserDisplayName(user: Pick<
  User,
  "first_name" | "last_name" | "username" | "email"
>): string {
  const name = [user.first_name, user.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  return name || user.username?.trim() || user.email;
}

export function formatUserRole(role: string | undefined | null): string {
  if (!role) return "—";
  return role.replace(/_/g, " ");
}

export function formatNullable(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

export function formatUserDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Derive a display status only from fields the API actually returns */
export function getUserStatusLabel(user: User): string {
  if (typeof user.is_banned === "boolean" && user.is_banned) return "Banned";
  if (typeof user.is_active === "boolean" && !user.is_active) return "Inactive";
  if (
    user.must_change_password === true ||
    user.email_verified === false
  ) {
    return "Pending";
  }
  if (user.is_active === true || user.email_verified === true) return "Active";
  return "—";
}

export function userMatchesSearch(user: User, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const haystack = [
    user.email,
    user.username,
    user.first_name,
    user.last_name,
    user.role,
    getUserDisplayName(user),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}
