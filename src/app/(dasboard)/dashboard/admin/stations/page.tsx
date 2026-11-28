"use client";

import { Radio } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/admin-page-header";

export default function AdminStationsPage() {
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Stations"
        description="Administrative controls for station operations."
      />
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Radio className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800">
            Stations admin coming soon
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            This section will host administrative station management tools. Use
            the main Stations page for day-to-day operations in the meantime.
          </p>
        </div>
      </div>
    </div>
  );
}
