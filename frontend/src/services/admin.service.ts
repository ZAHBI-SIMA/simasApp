import api from './api';

export interface AdminStats {
  products: number;
  formulas: number;
  subscriptions: number;
  claims: number;
  clients: number;
  admins: number;
}

export const adminService = {
  getStats(): Promise<{ success: boolean; data: AdminStats }> {
    return api.get('/admin/stats');
  },
};
