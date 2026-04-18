import api from './api';
import type { LoginPayload, RegisterPayload, ApiResponse, User } from '@/types';

export const authService = {
  login(payload: LoginPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    return api.post('/auth/login', payload);
  },

  register(payload: RegisterPayload): Promise<ApiResponse<{ user: User; token: string }>> {
    return api.post('/auth/register', payload);
  },
};
