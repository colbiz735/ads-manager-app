"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateAdminUser } from "@/src/hooks/use-users";
import { CreateAdminUserDto, UserRole } from "@/src/types/interfaces";
import { ADMIN_CREATE_ROLES, formatUserRole } from "@/src/lib/user-utils";
import { UserRoles } from "@/src/types/enums";

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type CreateUserForm = CreateAdminUserDto;

export function CreateUserDialog({ open, onOpenChange }: CreateUserDialogProps) {
  const createMutation = useCreateAdminUser();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateUserForm>({
    defaultValues: {
      email: "",
      password: "",
      username: "",
      first_name: "",
      last_name: "",
      role: UserRoles.ADMIN,
    },
  });

  useEffect(() => {
    if (!open) {
      reset({
        email: "",
        password: "",
        username: "",
        first_name: "",
        last_name: "",
        role: UserRoles.ADMIN,
      });
    }
  }, [open, reset]);

  const onSubmit = (data: CreateUserForm) => {
    if (createMutation.isPending) return;

    const payload: CreateAdminUserDto = {
      email: data.email.trim(),
      password: data.password,
      role: data.role,
    };
    if (data.username?.trim()) payload.username = data.username.trim();
    if (data.first_name?.trim()) payload.first_name = data.first_name.trim();
    if (data.last_name?.trim()) payload.last_name = data.last_name.trim();

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("User created successfully");
        onOpenChange(false);
      },
      onError: (err) => {
        toast.error(err.message || "Failed to create user");
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>
            Create an admin, manager, or super admin account. They will be
            asked to change their password on first login.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="create-first-name">First name</Label>
              <Input
                id="create-first-name"
                disabled={createMutation.isPending}
                {...register("first_name")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-last-name">Last name</Label>
              <Input
                id="create-last-name"
                disabled={createMutation.isPending}
                {...register("last_name")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-email">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="create-email"
              type="email"
              disabled={createMutation.isPending}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email",
                },
              })}
            />
            {errors.email && (
              <p className="text-[11px] text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-username">Username</Label>
            <Input
              id="create-username"
              disabled={createMutation.isPending}
              {...register("username")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-password">
              Password <span className="text-red-500">*</span>
            </Label>
            <Input
              id="create-password"
              type="password"
              disabled={createMutation.isPending}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
            {errors.password && (
              <p className="text-[11px] text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              Role <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="role"
              control={control}
              rules={{ required: "Role is required" }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => field.onChange(v as UserRole)}
                  disabled={createMutation.isPending}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ADMIN_CREATE_ROLES.map((role) => (
                      <SelectItem key={role} value={role} className="capitalize">
                        {formatUserRole(role)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.role && (
              <p className="text-[11px] text-red-500">{errors.role.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating…" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
