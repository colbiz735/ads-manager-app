import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiService } from "../lib/api";
import {
  AcceptInviteDto,
  CreateAdminUserDto,
  InviteUserDto,
  UpdateUserDto,
} from "../types/interfaces";

export const USER_KEYS = {
  users: ["users"] as const,
  user: (id: string) => ["users", id] as const,
};

export function useFetchUsers() {
  return useQuery({
    queryKey: USER_KEYS.users,
    queryFn: apiService.getUsers,
    staleTime: 60 * 1000,
  });
}

export function useFetchUser(id: string | null) {
  return useQuery({
    queryKey: USER_KEYS.user(id ?? ""),
    queryFn: () => apiService.getUserById(id!),
    enabled: !!id,
  });
}

export function useInviteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: InviteUserDto) => apiService.inviteUser(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.users });
    },
  });
}

export function useCreateAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateAdminUserDto) => apiService.createAdminUser(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.users });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) =>
      apiService.updateUser(id, dto),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.users });
      queryClient.invalidateQueries({
        queryKey: USER_KEYS.user(variables.id),
      });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.users });
    },
  });
}

export function useAcceptInvite() {
  return useMutation({
    mutationFn: (dto: AcceptInviteDto) => apiService.acceptInvite(dto),
  });
}
