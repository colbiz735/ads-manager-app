"use client";

import { AdminSidebar } from "@/src/components/admin/admin-sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <AdminSidebar />
      <div className="min-w-0 flex-1 space-y-5">{children}</div>
    </div>
  );
}
