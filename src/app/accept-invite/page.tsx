"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAcceptInvite } from "@/src/hooks/use-users";
import { AcceptInviteDto } from "@/src/types/interfaces";

type AcceptInviteFormValues = AcceptInviteDto & {
  confirmPassword: string;
};

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromLink = searchParams.get("email") || "";
  const acceptMutation = useAcceptInvite();
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AcceptInviteFormValues>({
    defaultValues: {
      email: emailFromLink,
      first_name: "",
      last_name: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (emailFromLink) {
      setValue("email", emailFromLink);
    }
  }, [emailFromLink, setValue]);

  const onSubmit = (data: AcceptInviteFormValues) => {
    if (acceptMutation.isPending) return;
    setFormError("");

    if (data.password !== data.confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }

    const payload: AcceptInviteDto = {
      email: data.email.trim(),
      password: data.password,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
    };
    if (data.username?.trim()) {
      payload.username = data.username.trim();
    }

    acceptMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Invitation accepted. Please log in.");
        router.push("/login");
      },
      onError: (err) => {
        const message =
          err instanceof Error ? err.message : "Failed to accept invitation";
        setFormError(message);
        toast.error(message);
      },
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-[440px]">
        <CardHeader>
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              A
            </div>
          </div>
          <CardTitle className="text-center text-2xl font-bold">
            Accept invitation
          </CardTitle>
          <p className="text-center text-sm text-slate-500">
            Complete your profile to join Ads Manager.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <div className="space-y-2">
              <Label htmlFor="accept-email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="accept-email"
                type="email"
                disabled={acceptMutation.isPending || !!emailFromLink}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email",
                  },
                })}
              />
              {errors.email && (
                <p className="text-[11px] text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="accept-first-name">
                  First name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="accept-first-name"
                  disabled={acceptMutation.isPending}
                  {...register("first_name", {
                    required: "First name is required",
                  })}
                />
                {errors.first_name && (
                  <p className="text-[11px] text-red-500">
                    {errors.first_name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="accept-last-name">
                  Last name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="accept-last-name"
                  disabled={acceptMutation.isPending}
                  {...register("last_name", {
                    required: "Last name is required",
                  })}
                />
                {errors.last_name && (
                  <p className="text-[11px] text-red-500">
                    {errors.last_name.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accept-username">Username</Label>
              <Input
                id="accept-username"
                disabled={acceptMutation.isPending}
                {...register("username")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accept-password">
                Password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="accept-password"
                type="password"
                disabled={acceptMutation.isPending}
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
              <Label htmlFor="accept-confirm-password">
                Confirm password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="accept-confirm-password"
                type="password"
                disabled={acceptMutation.isPending}
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                })}
              />
              {errors.confirmPassword && (
                <p className="text-[11px] text-red-500">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full cursor-pointer"
              disabled={acceptMutation.isPending}
            >
              {acceptMutation.isPending
                ? "Creating account…"
                : "Accept invitation"}
            </Button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="text-blue-600 hover:underline">
                Log in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-slate-500">
          Loading…
        </div>
      }
    >
      <AcceptInviteForm />
    </Suspense>
  );
}
