import api from './api';
import type { LoginPayload, RegisterPayload, ApiResponse, User } from '@/types';

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    return api.post('/auth/login', payload);
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    return api.post('/auth/register', payload);
  },
};
