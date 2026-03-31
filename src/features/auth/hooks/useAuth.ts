import { useMutation } from '@tanstack/react-query';
import { useAuthStore, UserRole } from '@/stores/authStore';
import { apiClient } from '@/lib/apiClient';

interface LoginCredentials {
  phone: string;
  password: string;
}

interface RegisterData {
  name: string;
  phone: string;
  password: string;
  role: UserRole;
  shop_name?: string;
  shop_address?: string;
}

interface AuthResponse {
  user: { id: string; name: string; phone: string; role: UserRole };
  token: string;
  shopId?: string;
}

export function useAuth() {
  const { setAuth, logout } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      apiClient.post<AuthResponse>('/auth/login', credentials, { skipAuth: true }),
    onSuccess: (data) => {
      setAuth(data.user, data.token);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) =>
      apiClient.post<AuthResponse>('/auth/register', data, { skipAuth: true }),
    onSuccess: (data) => {
      setAuth(data.user, data.token);
    },
  });

  return {
    // mutate variants — callers can pass { onError } to handle errors inline
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error: loginMutation.error || registerMutation.error,
  };
}
