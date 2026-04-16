import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

interface ClientUser {
  id: string;
  username: string;
  fullName: string;
  phone: string;
  email?: string;
  mustChangePassword: boolean;
}

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

type UserType = 'client' | 'admin';

export const useAuthStore = defineStore('auth', () => {
  // Token en mémoire (pas localStorage — sécurité XSS)
  // Le token JWT est rechargé via le refresh flow si la page est rechargée
  const token = ref<string | null>(null);
  const userType = ref<UserType | null>(null);
  const clientUser = ref<ClientUser | null>(null);
  const adminUser = ref<AdminUser | null>(null);

  // ── Getters ──────────────────────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value);
  const isClient = computed(() => userType.value === 'client');
  const isAdmin = computed(() => userType.value === 'admin');

  const user = computed(() => {
    if (userType.value === 'client') return clientUser.value;
    if (userType.value === 'admin') return adminUser.value;
    return null;
  });

  // ── Actions ──────────────────────────────────────────────────────────────
  const setClientSession = (data: { token: string; user: ClientUser }) => {
    token.value = data.token;
    userType.value = 'client';
    clientUser.value = data.user;
    adminUser.value = null;
  };

  const setAdminSession = (data: { token: string; user: AdminUser }) => {
    token.value = data.token;
    userType.value = 'admin';
    adminUser.value = data.user;
    clientUser.value = null;
  };

  const logout = () => {
    token.value = null;
    userType.value = null;
    clientUser.value = null;
    adminUser.value = null;
  };

  return {
    token,
    userType,
    clientUser,
    adminUser,
    isAuthenticated,
    isClient,
    isAdmin,
    user,
    setClientSession,
    setAdminSession,
    logout,
  };
});
