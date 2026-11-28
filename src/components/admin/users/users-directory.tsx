"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmDialog } from "@/src/components/dasboard/delete-confirm-dialog";
import { useDeleteUser, useFetchUsers } from "@/src/hooks/use-users";
import { User } from "@/src/types/interfaces";
import {
  formatNullable,
  formatUserDate,
  formatUserRole,
  getUserDisplayName,
  getUserStatusLabel,
  userMatchesSearch,
} from "@/src/lib/user-utils";
import { AdminPageHeader } from "../admin-page-header";
import { InviteUserDialog } from "./invite-user-dialog";
import { CreateUserDialog } from "./create-user-dialog";
import { EditUserDialog } from "./edit-user-dialog";
import { UserDetailsDrawer } from "./user-details-drawer";

export function UsersDirectory() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useFetchUsers();
  const deleteMutation = useDeleteUser();

  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsUser, setDetailsUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const users = data ?? [];

  const filtered = useMemo(
    () => users.filter((user) => userMatchesSearch(user, search)),
    [users, search],
  );

  const showStatusColumn = users.some(
    (u) =>
      typeof u.is_active === "boolean" ||
      typeof u.is_banned === "boolean" ||
      typeof u.email_verified === "boolean" ||
      typeof u.must_change_password === "boolean",
  );
  const showCreatedColumn = users.some((u) => !!u.created_at);

  const handleDelete = async () => {
    if (!deleteTarget || deleteMutation.isPending) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(
        `"${getUserDisplayName(deleteTarget)}" has been deleted`,
      );
      if (detailsUser?.id === deleteTarget.id) setDetailsUser(null);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete user",
      );
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Users"
        description="Manage invitations and accounts across the platform."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setInviteOpen(true)}
              className="gap-1.5"
            >
              <UserPlus className="h-4 w-4" />
              Invite user
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
              <Users className="h-4 w-4" />
              Create user
            </Button>
          </>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-slate-800">
              User directory
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              <span className="font-medium text-slate-500">
                {filtered.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-slate-500">{users.length}</span>{" "}
              user{users.length !== 1 ? "s" : ""}
              {isFetching && !isLoading ? " · refreshing…" : ""}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search users…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 border-slate-200 pl-8 text-xs"
            />
          </div>
        </div>

        {isLoading && (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full bg-slate-100" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-start gap-3 p-8">
            <p className="text-sm text-red-500">
              {error instanceof Error
                ? error.message
                : "Failed to load users."}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <Users className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">
              {search ? "No users match your search" : "No users yet"}
            </p>
            <p className="max-w-sm text-xs text-slate-400">
              {search
                ? "Try a different name, email, or role."
                : "Invite someone or create an admin account to get started."}
            </p>
            {!search && (
              <div className="mt-2 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInviteOpen(true)}
                >
                  Invite user
                </Button>
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  Create user
                </Button>
              </div>
            )}
          </div>
        )}

        {!isLoading && !isError && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Username</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  {showStatusColumn && <th className="px-5 py-3">Status</th>}
                  {showCreatedColumn && (
                    <th className="px-5 py-3">Created</th>
                  )}
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-50 transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => setDetailsUser(user)}
                        className="text-left font-medium text-slate-800 hover:text-blue-600"
                      >
                        {getUserDisplayName(user)}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {formatNullable(user.username)}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{user.email}</td>
                    <td className="px-5 py-3">
                      <Badge variant="secondary" className="capitalize">
                        {formatUserRole(user.role)}
                      </Badge>
                    </td>
                    {showStatusColumn && (
                      <td className="px-5 py-3 text-slate-600">
                        {getUserStatusLabel(user)}
                      </td>
                    )}
                    {showCreatedColumn && (
                      <td className="px-5 py-3 text-slate-600">
                        {formatUserDate(user.created_at)}
                      </td>
                    )}
                    <td className="px-5 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for ${getUserDisplayName(user)}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setDetailsUser(user)}
                          >
                            <Eye className="h-4 w-4" />
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setEditUser(user)}>
                            <Pencil className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleteTarget(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InviteUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      <EditUserDialog
        user={editUser}
        open={!!editUser}
        onOpenChange={(open) => {
          if (!open) setEditUser(null);
        }}
      />
      <UserDetailsDrawer
        userId={detailsUser?.id ?? null}
        fallbackUser={detailsUser}
        open={!!detailsUser}
        onClose={() => setDetailsUser(null)}
        onEdit={setEditUser}
      />
      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        resourceType="user"
        resourceName={
          deleteTarget ? getUserDisplayName(deleteTarget) : "this user"
        }
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
