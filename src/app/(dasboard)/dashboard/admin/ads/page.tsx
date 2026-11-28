"use client";

import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import AdsList from "./ads-list";

export default function AdminAdsPage() {
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Ads Review"
        description="Administrative controls for advertisement inventory and review."
      />
      <AdsList />
    </div>
  );
}