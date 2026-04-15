import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, LoginPayload, RegisterPayload } from '@/types';
import { authService } from '@/services/auth.service';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));

  const isAuthenticated = computed(() => !!token.value);

  const login = async (payload: LoginPayload) => {
    const response = await authService.login(payload);
    if (response.success && response.data) {
      user.value = response.data.user;
      token.value = response.data.token;
      localStorage.setItem('token', response.data.token);
    }
    return response;
  };

  const register = async (payload: RegisterPayload) => {
    const response = await authService.register(payload);
    if (response.success && response.data) {
      user.value = response.data.user;
      token.value = response.data.token;
      localStorage.setItem('token', response.data.token);
    }
    return response;
  };

  const logout = () => {
    user.value = null;
    token.value = null;
    localStorage.removeItem('token');
  };

  return { user, token, isAuthenticated, login, register, logout };
});
