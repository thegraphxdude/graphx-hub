import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { meResponseSchema, type AuthUser, type LoginRequest } from '@graphx/shared';
import { ApiError, api } from '../api';

export const ME_QUERY_KEY = ['auth', 'me'] as const;

/** The logged-in user, or `null` when there is no valid session. */
export function useMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async (): Promise<AuthUser | null> => {
      try {
        return (await api('/auth/me', { schema: meResponseSchema })).user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
    retry: (failureCount, err) =>
      !(err instanceof ApiError && err.status < 500 && err.status > 0) && failureCount < 2,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginRequest) =>
      api('/auth/login', { method: 'POST', body, schema: meResponseSchema }),
    onSuccess: ({ user }) => queryClient.setQueryData(ME_QUERY_KEY, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      // Forget everything cached for this user, then mark them logged out.
      queryClient.clear();
      queryClient.setQueryData(ME_QUERY_KEY, null);
    },
  });
}
