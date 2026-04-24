<template>
  <div class="profile-menu-container">
    <!-- Bouton avatar -->
    <button
      class="profile-trigger"
      :class="{ 'profile-trigger--active': isOpen }"
      @click="isOpen = !isOpen"
      :aria-label="`Menu profil de ${fullName}`"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      type="button"
    >
      <span class="avatar" :style="{ background: avatarColor }">
        {{ initials }}
        <span class="avatar-status" aria-label="En ligne"></span>
      </span>
      <span class="trigger-meta">
        <span class="trigger-name">{{ fullName }}</span>
        <span class="trigger-role">Client</span>
      </span>
      <svg class="trigger-chevron" :class="{ 'trigger-chevron--open': isOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    </button>

    <!-- Dropdown panel -->
    <Transition name="profile-panel">
      <div
        v-if="isOpen"
        class="profile-panel"
        role="menu"
        aria-label="Menu du profil client"
      >
        <!-- En-tête : avatar + identité -->
        <header class="profile-header">
          <span class="avatar avatar--lg" :style="{ background: avatarColor }">
            {{ initials }}
          </span>
          <div class="profile-identity">
            <p class="profile-name">{{ fullName }}</p>
            <p class="profile-sub">{{ phone }}</p>
            <span class="profile-role-badge">
              <span class="role-dot" aria-hidden="true"></span>
              Espace Client
            </span>
          </div>
        </header>

        <!-- Statut -->
        <div class="profile-stats">
          <div class="stat-item">
            <span class="stat-value status-online">
              <span class="status-dot"></span>
              En ligne
            </span>
            <span class="stat-label">Statut</span>
          </div>
          <div class="stat-separator" aria-hidden="true"></div>
          <div class="stat-item">
            <span class="stat-value">{{ username }}</span>
            <span class="stat-label">Identifiant</span>
          </div>
        </div>

        <!-- Compte -->
        <div class="menu-group">
          <p class="menu-group-label">Mon compte</p>
          <button class="menu-item" @click="goTo('/client/profile')" role="menuitem" type="button">
            <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span class="menu-text">Mon profil</span>
            <span class="menu-hint">Voir &amp; éditer</span>
          </button>
          <button class="menu-item" @click="goTo('/auth/change-password')" role="menuitem" type="button">
            <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span class="menu-text">Changer le mot de passe</span>
          </button>
        </div>

        <div class="menu-divider" aria-hidden="true"></div>

        <!-- Préférences -->
        <div class="menu-group">
          <p class="menu-group-label">Préférences</p>
          <div class="menu-item menu-item--toggle" role="menuitemcheckbox" :aria-checked="darkMode">
            <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
            <span class="menu-text">Mode sombre</span>
            <button
              class="toggle-switch"
              :class="{ 'toggle-switch--on': darkMode }"
              @click="toggleDarkMode"
              :aria-label="darkMode ? 'Désactiver le mode sombre' : 'Activer le mode sombre'"
              type="button"
            >
              <span class="toggle-thumb"></span>
            </button>
          </div>
        </div>

        <div class="menu-divider" aria-hidden="true"></div>

        <!-- Déconnexion -->
        <button class="menu-item menu-item--danger" @click="handleLogout" role="menuitem" type="button">
          <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span class="menu-text">Se déconnecter</span>
        </button>
      </div>
    </Transition>

    <!-- Backdrop -->
    <Transition name="backdrop">
      <div
        v-if="isOpen"
        class="profile-backdrop"
        @click="isOpen = false"
        aria-hidden="true"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const authStore = useAuthStore();

const isOpen = ref(false);
const darkMode = ref(false);

const fullName = computed(() => authStore.clientUser?.fullName || 'Client');
const phone = computed(() => authStore.clientUser?.phone || '—');
const username = computed(() => authStore.clientUser?.username || '—');

const initials = computed(() => {
  const name = fullName.value.trim();
  if (!name) return '?';
  const parts = name.split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

const avatarColor = computed(() => {
  const palettes = [
    'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
    'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    'linear-gradient(135deg, #10B981 0%, #047857 100%)',
    'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
    'linear-gradient(135deg, #06B6D4 0%, #0E7490 100%)',
    'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
  ];
  const name = fullName.value;
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
});

const goTo = (path: string) => {
  isOpen.value = false;
  router.push(path).catch(() => {});
};

const toggleDarkMode = () => {
  darkMode.value = !darkMode.value;
  document.documentElement.classList.toggle('dark', darkMode.value);
  try { localStorage.setItem('sim-theme', darkMode.value ? 'dark' : 'light'); } catch {}
};

const handleLogout = () => {
  isOpen.value = false;
  authStore.logout();
  router.push('/');
};

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) isOpen.value = false;
};

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown);
  try {
    const saved = localStorage.getItem('sim-theme');
    darkMode.value = saved === 'dark';
    if (darkMode.value) document.documentElement.classList.add('dark');
  } catch {}
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
.profile-menu-container { position: relative; }

.profile-trigger {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: transparent;
  border: 1px solid transparent;
  padding: 4px var(--space-2) 4px 4px;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: inherit;
}

.profile-trigger:hover {
  background: var(--color-bg);
  border-color: var(--color-border);
}

.profile-trigger:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.15);
  border-color: var(--color-primary);
}

.profile-trigger--active {
  background: var(--color-bg);
  border-color: var(--color-primary);
}

.trigger-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
  max-width: 140px;
}

.trigger-name {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.trigger-role {
  font-size: 11px;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.trigger-chevron {
  width: 16px;
  height: 16px;
  color: var(--color-text-secondary);
  flex-shrink: 0;
  transition: transform 200ms ease;
}

.trigger-chevron--open { transform: rotate(180deg); }

.avatar {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: white;
  font-weight: var(--font-bold);
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  letter-spacing: 0.02em;
  user-select: none;
}

.avatar--lg { width: 56px; height: 56px; font-size: 20px; }

.avatar-status {
  position: absolute;
  bottom: -1px;
  right: -1px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10B981;
  border: 2px solid var(--color-surface);
}

.profile-panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  width: 320px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  z-index: 300;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
  padding: var(--space-2);
}

.profile-backdrop {
  position: fixed;
  inset: 0;
  z-index: 250;
  background: transparent;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-3) var(--space-4);
  background: linear-gradient(135deg, rgba(0, 75, 156, 0.06) 0%, rgba(81, 174, 226, 0.06) 100%);
  border-radius: var(--radius-xl);
  margin-bottom: var(--space-2);
}

.profile-identity { flex: 1; min-width: 0; }

.profile-name {
  margin: 0 0 2px 0;
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--color-text);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile-sub {
  margin: 0 0 6px 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.profile-role-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: var(--font-bold);
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.role-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--color-primary); }

.profile-stats {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  margin-bottom: var(--space-2);
  background: var(--color-bg);
  border-radius: var(--radius-lg);
}

.stat-item { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.stat-value {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-online { color: #10B981; }

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10B981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  flex-shrink: 0;
}

.stat-label { font-size: 10px; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
.stat-separator { width: 1px; align-self: stretch; background: var(--color-border); }

.menu-group { padding: 4px 0; }

.menu-group-label {
  margin: 0;
  padding: 6px var(--space-3) 4px;
  font-size: 10px;
  font-weight: var(--font-bold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--text-sm);
  color: var(--color-text);
  text-decoration: none;
  text-align: left;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.menu-item:hover { background: var(--color-bg); }

.menu-item:focus {
  outline: none;
  background: var(--color-bg);
  box-shadow: inset 0 0 0 2px var(--color-primary);
}

.menu-icon { width: 18px; height: 18px; color: var(--color-text-secondary); flex-shrink: 0; transition: color var(--transition-fast); }
.menu-item:hover .menu-icon { color: var(--color-primary); }
.menu-text { flex: 1; font-weight: var(--font-medium); }
.menu-hint { font-size: 11px; color: var(--color-text-secondary); font-weight: var(--font-medium); }

.menu-item--toggle { cursor: default; }
.menu-item--toggle:hover { background: transparent; }

.menu-item--danger { color: #DC2626; }
.menu-item--danger .menu-icon { color: #DC2626; }
.menu-item--danger:hover { background: rgba(220, 38, 38, 0.08); }
.menu-item--danger:hover .menu-icon { color: #B91C1C; }

.toggle-switch {
  position: relative;
  width: 36px;
  height: 20px;
  border: none;
  border-radius: 999px;
  background: #CBD5E1;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: background var(--transition-fast);
}

.toggle-switch--on { background: var(--color-primary); }

.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background: white;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: left 200ms ease;
}

.toggle-switch--on .toggle-thumb { left: 18px; }
.toggle-switch:focus { outline: none; box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.25); }

.menu-divider { height: 1px; background: var(--color-border); margin: 6px var(--space-2); }

.profile-panel-enter-active,
.profile-panel-leave-active {
  transition: opacity 200ms ease, transform 200ms ease;
  transform-origin: top right;
}

.profile-panel-enter-from,
.profile-panel-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

.backdrop-enter-active,
.backdrop-leave-active { transition: opacity var(--transition-normal); }
.backdrop-enter-from,
.backdrop-leave-to { opacity: 0; }

@media (max-width: 768px) {
  .trigger-meta { display: none; }
  .profile-panel { width: calc(100vw - var(--space-4)); right: calc(-1 * var(--space-2)); }
}

@media (prefers-reduced-motion: reduce) {
  .profile-panel-enter-active,
  .profile-panel-leave-active,
  .trigger-chevron,
  .toggle-thumb { transition: none; }
}
</style>
