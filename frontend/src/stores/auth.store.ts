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

interface GestionnaireUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

type UserType = 'client' | 'admin' | 'gestionnaire';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null);
  const userType = ref<UserType | null>(null);
  const clientUser = ref<ClientUser | null>(null);
  const adminUser = ref<AdminUser | null>(null);
  const gestionnaireUser = ref<GestionnaireUser | null>(null);

  // ── Getters ──────────────────────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value);
  const isClient = computed(() => userType.value === 'client');
  const isAdmin = computed(() => userType.value === 'admin');
  const isGestionnaire = computed(() => userType.value === 'gestionnaire');

  const user = computed(() => {
    if (userType.value === 'client') return clientUser.value;
    if (userType.value === 'admin') return adminUser.value;
    if (userType.value === 'gestionnaire') return gestionnaireUser.value;
    return null;
  });

  // ── Actions ──────────────────────────────────────────────────────────────
  const setClientSession = (data: { token: string; user: ClientUser }) => {
    token.value = data.token;
    userType.value = 'client';
    clientUser.value = data.user;
    adminUser.value = null;
    gestionnaireUser.value = null;
  };

  const setAdminSession = (data: { token: string; user: AdminUser }) => {
    token.value = data.token;
    userType.value = 'admin';
    adminUser.value = data.user;
    clientUser.value = null;
    gestionnaireUser.value = null;
  };

  const setGestionnaireSession = (data: { token: string; user: GestionnaireUser }) => {
    token.value = data.token;
    userType.value = 'gestionnaire';
    gestionnaireUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
  };

  const logout = () => {
    token.value = null;
    userType.value = null;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
  };

  return {
    token,
    userType,
    clientUser,
    adminUser,
    gestionnaireUser,
    isAuthenticated,
    isClient,
    isAdmin,
    isGestionnaire,
    user,
    setClientSession,
    setAdminSession,
    setGestionnaireSession,
    logout,
  };
});
