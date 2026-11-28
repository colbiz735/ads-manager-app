import { LucideIcon, Megaphone, Radio, Users } from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

/**
 * Config-driven admin navigation.
 * Add new sections here — the layout sidebar picks them up automatically.
 */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Users",
    href: "/dashboard/admin/users",
    icon: Users,
    description: "Invite, create, and manage platform users",
  },
  {
    label: "Ads",
    href: "/dashboard/admin/ads",
    icon: Megaphone,
    description: "Administrative ad controls",
  },
  {
    label: "Stations",
    href: "/dashboard/admin/stations",
    icon: Radio,
    description: "Administrative station controls",
  },
];

export function getAdminNavItem(pathname: string): AdminNavItem | undefined {
  return ADMIN_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
