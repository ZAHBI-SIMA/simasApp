import api from './api';
import type { LoginPayload, RegisterPayload, ApiResponse, User } from '@/types';

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
};
