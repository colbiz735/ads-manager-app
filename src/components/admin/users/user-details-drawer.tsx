"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User } from "@/src/types/interfaces";
import { useFetchUser } from "@/src/hooks/use-users";
import {
  formatNullable,
  formatUserDate,
  formatUserRole,
  getUserDisplayName,
  getUserStatusLabel,
} from "@/src/lib/user-utils";

interface UserDetailsDrawerProps {
  userId: string | null;
  fallbackUser?: User | null;
  open: boolean;
  onClose: () => void;
  onEdit: (user: User) => void;
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 border-b border-slate-100 py-3 last:border-0">
      <dt className="text-xs font-medium text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800 break-words">{value}</dd>
    </div>
  );
}

export function UserDetailsDrawer({
  userId,
  fallbackUser,
  open,
  onClose,
  onEdit,
}: UserDetailsDrawerProps) {
  const { data, isLoading, isError, error } = useFetchUser(open ? userId : null);
  const user = data ?? fallbackUser ?? null;

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <aside
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2
              id="user-details-title"
              className="text-base font-semibold text-slate-900"
            >
              User details
            </h2>
            <p className="text-xs text-slate-400">
              Profile information for this account
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {isLoading && !user && (
            <div className="space-y-3">
              <Skeleton className="h-6 w-2/3 bg-slate-100" />
              <Skeleton className="h-4 w-full bg-slate-100" />
              <Skeleton className="h-4 w-5/6 bg-slate-100" />
              <Skeleton className="h-4 w-4/6 bg-slate-100" />
            </div>
          )}

          {isError && !user && (
            <p className="text-sm text-red-500">
              {error instanceof Error
                ? error.message
                : "Failed to load user details."}
            </p>
          )}

          {user && (
            <>
              <div className="mb-4">
                <p className="text-lg font-semibold text-slate-900">
                  {getUserDisplayName(user)}
                </p>
                <p className="text-sm text-slate-500">{user.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {formatUserRole(user.role)}
                  </Badge>
                  {getUserStatusLabel(user) !== "—" && (
                    <Badge variant="outline">{getUserStatusLabel(user)}</Badge>
                  )}
                </div>
              </div>

              <dl>
                <DetailRow label="First name" value={formatNullable(user.first_name)} />
                <DetailRow label="Last name" value={formatNullable(user.last_name)} />
                <DetailRow label="Username" value={formatNullable(user.username)} />
                <DetailRow label="Email" value={user.email} />
                <DetailRow
                  label="Role"
                  value={
                    <span className="capitalize">{formatUserRole(user.role)}</span>
                  }
                />
                <DetailRow label="Status" value={getUserStatusLabel(user)} />
                <DetailRow
                  label="Created"
                  value={formatUserDate(user.created_at)}
                />
                <DetailRow
                  label="Updated"
                  value={formatUserDate(user.updated_at)}
                />
              </dl>
            </>
          )}
        </div>

        {user && (
          <div className="border-t border-slate-100 px-5 py-4">
            <Button
              className="w-full"
              onClick={() => {
                onEdit(user);
                onClose();
              }}
            >
              Edit user
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
