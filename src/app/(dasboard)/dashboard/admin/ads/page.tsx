"use client";

import { Megaphone } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/admin-page-header";

export default function AdminAdsPage() {
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Ads"
        description="Administrative controls for advertisement inventory."
      />
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Megaphone className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800">
            Ads admin coming soon
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            This section will host administrative ad management tools. The
            navigation is ready for when this feature ships.
          </p>
        </div>
      </div>
    </div>
  );
}
