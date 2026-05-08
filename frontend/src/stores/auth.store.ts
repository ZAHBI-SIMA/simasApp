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

interface DistributeurUser {
  id: string;
  name: string;
  code: string;
  email: string | null;
  phone?: string | null;
  contactName?: string | null;
  isActive: boolean;
}

type UserType = 'client' | 'admin' | 'gestionnaire' | 'partenaire' | 'distributeur';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null);
  const userType = ref<UserType | null>(null);
  const clientUser = ref<ClientUser | null>(null);
  const adminUser = ref<AdminUser | null>(null);
  const gestionnaireUser = ref<GestionnaireUser | null>(null);
  const partenaireUser = ref<PartenaireUser | null>(null);
  const distributeurUser = ref<DistributeurUser | null>(null);

  // ── Getters ──────────────────────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value);
  const isClient = computed(() => userType.value === 'client');
  const isAdmin = computed(() => userType.value === 'admin');
  const isGestionnaire = computed(() => userType.value === 'gestionnaire');
  const isPartenaire = computed(() => userType.value === 'partenaire');
  const isDistributeur = computed(() => userType.value === 'distributeur');

  const user = computed(() => {
    if (userType.value === 'client') return clientUser.value;
    if (userType.value === 'admin') return adminUser.value;
    if (userType.value === 'gestionnaire') return gestionnaireUser.value;
    if (userType.value === 'partenaire') return partenaireUser.value;
    if (userType.value === 'distributeur') return distributeurUser.value;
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
    distributeurUser.value = null;
  };

  const setAdminSession = (data: { token: string; user: AdminUser }) => {
    token.value = data.token;
    userType.value = 'admin';
    adminUser.value = data.user;
    clientUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
    distributeurUser.value = null;
  };

  const setGestionnaireSession = (data: { token: string; user: GestionnaireUser }) => {
    token.value = data.token;
    userType.value = 'gestionnaire';
    gestionnaireUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
    partenaireUser.value = null;
    distributeurUser.value = null;
  };

  const setPartenaireSession = (data: { token: string; user: PartenaireUser }) => {
    token.value = data.token;
    userType.value = 'partenaire';
    partenaireUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
    distributeurUser.value = null;
  };

  const setDistributeurSession = (data: { token: string; user: DistributeurUser }) => {
    token.value = data.token;
    userType.value = 'distributeur';
    distributeurUser.value = data.user;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
  };

  const logout = () => {
    token.value = null;
    userType.value = null;
    clientUser.value = null;
    adminUser.value = null;
    gestionnaireUser.value = null;
    partenaireUser.value = null;
    distributeurUser.value = null;
  };

  return {
    token,
    userType,
    clientUser,
    adminUser,
    gestionnaireUser,
    partenaireUser,
    distributeurUser,
    isAuthenticated,
    isClient,
    isAdmin,
    isGestionnaire,
    isPartenaire,
    isDistributeur,
    user,
    setClientSession,
    setAdminSession,
    setGestionnaireSession,
    setPartenaireSession,
    setDistributeurSession,
    logout,
  };
});
