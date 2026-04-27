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

interface PartenaireUser {
  id: string;
  companyName: string;
  email: string;
  phone?: string;
  contactName?: string;
  isActive: boolean;
}

type UserType = 'client' | 'admin' | 'gestionnaire' | 'partenaire';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null);
  const userType = ref<UserType | null>(null);
  const clientUser = ref<ClientUser | null>(null);
  const adminUser = ref<AdminUser | null>(null);
  const gestionnaireUser = ref<GestionnaireUser | null>(null);
  const partenaireUser = ref<PartenaireUser | null>(null);

  // ── Getters ──────────────────────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value);
  const isClient = computed(() => userType.value === 'client');
  const isAdmin = computed(() => userType.value === 'admin');
  const isGestionnaire = computed(() => userType.value === 'gestionnaire');
  const isPartenaire = computed(() => userType.value === 'partenaire');

  const user = computed(() => {
    if (userType.value === 'client') return clientUser.value;
    if (userType.value === 'admin') return adminUser.value;
    if (userType.value === 'gestionnaire') return gestionnaireUser.value;
    if (userType.value === 'partenaire') return partenaireUser.value;
    return null;
  });

  // ── Actions ──────────────────────────────────────────────────────────────
  const setClientSession = (data: { token: string; user: ClientUser }) => {
    token.value = data.token;
    userType.value = 'client';
    clientUser.value = data.user;
    adminUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
  };

  const setAdminSession = (data: { token: string; user: AdminUser }) => {
    token.value = data.token;
    userType.value = 'admin';
    adminUser.value = data.user;
    clientUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
  };

  const setGestionnaireSession = (data: { token: string; user: GestionnaireUser }) => {
    token.value = data.token;
    userType.value = 'gestionnaire';
    gestionnaireUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
    partenaireUser.value = null;
  };

  const setPartenaireSession = (data: { token: string; user: PartenaireUser }) => {
    token.value = data.token;
    userType.value = 'partenaire';
    partenaireUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
  };

  const logout = () => {
    token.value = null;
    userType.value = null;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
  };

  return {
    token,
    userType,
    clientUser,
    adminUser,
    gestionnaireUser,
    partenaireUser,
    isAuthenticated,
    isClient,
    isAdmin,
    isGestionnaire,
    isPartenaire,
    user,
    setClientSession,
    setAdminSession,
    setGestionnaireSession,
    setPartenaireSession,
    logout,
  };
});
