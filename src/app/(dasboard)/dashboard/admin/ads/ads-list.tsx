"use client";

import { useMemo, useState } from "react";
import {
  useFetchSchedules,
  useUpdateScheduleStatus,
} from "@/src/hooks/use-schedules";
import { ScheduleResponse } from "@/src/types/interfaces";
import { ScheduleStatus } from "@/src/types/enums";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, CheckCircle, XCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/src/components/dasboard/status-badge";
import { deriveMediaName } from "@/src/lib/client-tracker-utils";
import MediaThumbnail from "@/src/components/dasboard/media-thumbnail";
import SchedulePreviewModal from "@/src/components/dasboard/schedule-preview-modal";

export default function AdsList() {
  const { data: ads, isLoading } = useFetchSchedules();
  const statusMutation = useUpdateScheduleStatus();

  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  // Filter schedules that are 'under-review'
  const underReviewSchedules = useMemo(() => {
    return ads?.filter((s) => s.status === ScheduleStatus.UNDER_REVIEW) ?? [];
  }, [ads]);

  const handleStatusChange = async (
    schedule: ScheduleResponse,
    status: ScheduleStatus,
  ) => {
    try {
      await statusMutation.mutateAsync({ schedule, status });
      toast.success(`Ad status updated to ${status}`);
    } catch {
      toast.error("Failed to update ad status");
    }
  };

  if (isLoading) return <div>Loading...</div>;

  // function deriveCdnShort(mediaUrl: string): import("react").ReactNode {
  //   throw new Error("Function not implemented.");
  // }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-800">
          Ads Under Review
        </h2>
      </div>

      <div className="divide-y divide-slate-100">
        {underReviewSchedules.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No ads currently under review.
          </div>
        ) : (
          underReviewSchedules.map((schedule) => {
            const globalIndex = underReviewSchedules?.indexOf(schedule);

            return (
              <div
                key={schedule.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center gap-3 min-w-0 cursor-pointer"
                    onClick={() => setPreviewIndex(globalIndex)}
                  >
                    <MediaThumbnail
                      url={schedule.mediaUrl}
                      type={schedule.mediaType}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate leading-tight hover:text-slate-900">
                        {deriveMediaName(schedule.mediaUrl)}
                      </p>
                      {/* <p className="text-[11px] text-slate-400 truncate mt-0.5 font-mono">
                        {deriveCdnShort(schedule.mediaUrl)}
                      </p> */}
                    </div>
                  </div>
                  <StatusBadge status={schedule.status} type="schedule" />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleStatusChange(schedule, ScheduleStatus.ACTIVE)
                    }
                  >
                    <CheckCircle size={14} className="mr-1" />
                    Approve
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusChange(schedule, ScheduleStatus.CANCELLED)
                        }
                      >
                        <XCircle size={14} className="mr-2 text-red-500" />
                        Reject
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })
        )}
      </div>
    
        {
    previewIndex !== null && (
      <SchedulePreviewModal
        schedules={underReviewSchedules}
        initialIndex={previewIndex}
        open={previewIndex !== null}
        onOpenChange={(o) => !o && setPreviewIndex(null)}
      />
    )
  }
    
    </div>
  );
}
