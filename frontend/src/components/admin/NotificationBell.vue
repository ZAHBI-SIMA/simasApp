<template>
  <div class="notification-bell-container">
    <!-- Bell Button -->
    <button
      class="notification-bell"
      @click="isOpen = !isOpen"
      :class="{ 'notification-bell--active': isOpen }"
      :aria-label="`Notifications (${notificationsStore.unreadCount} non lues)`"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
    >
      <!-- Bell Icon -->
      <svg
        class="bell-icon"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>

      <!-- Badge 2 états :
           🔴 subscription non lue → rouge pulsant
           🟠 autre notif non lue  → orange pulsant
           (masqué si aucune notification non lue) -->
      <span
        v-if="notificationsStore.hasUnread"
        class="bell-badge"
        :class="{
          'bell-badge--subscription': hasUnreadSubscriptions,
          'bell-badge--other':        !hasUnreadSubscriptions,
        }"
        :aria-label="`${notificationsStore.unreadCount} notification(s) non lue(s)`"
      >
        {{ notificationsStore.unreadCount > 99 ? '99+' : notificationsStore.unreadCount }}
      </span>
    </button>

    <!-- Dropdown Panel -->
    <Transition name="notification-panel">
      <div
        v-if="isOpen"
        class="notification-panel"
        role="dialog"
        aria-label="Panneau des notifications"
      >
        <NotificationCenter @close="isOpen = false" />
      </div>
    </Transition>

    <!-- Backdrop (click outside to close) -->
    <Transition name="backdrop">
      <div
        v-if="isOpen"
        class="notification-backdrop"
        @click="isOpen = false"
        aria-hidden="true"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useNotificationsStore } from '@/stores/notifications.store';
import NotificationCenter from './NotificationCenter.vue';

const notificationsStore = useNotificationsStore();
const isOpen = ref(false);
let refreshInterval: ReturnType<typeof setInterval> | null = null;

// 🔴 Rouge si parmi les non-lus il y a des souscriptions
const hasUnreadSubscriptions = computed(() =>
  notificationsStore.notifications.some((n: any) => !n.isRead && n.type === 'subscription')
);

// Fermeture sur Escape
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) isOpen.value = false;
};

// Rafraîchit toutes les 20 secondes
const startAutoRefresh = () => {
  refreshInterval = setInterval(() => notificationsStore.updateUnreadCount(), 20000);
};

const stopAutoRefresh = () => {
  if (refreshInterval) { clearInterval(refreshInterval); refreshInterval = null; }
};

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown);
  notificationsStore.updateUnreadCount();
  startAutoRefresh();
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown);
  stopAutoRefresh();
});
</script>

<style scoped>
/* ═══════════════════════════════════════════════════════ */
/* BELL                                                    */
/* ═══════════════════════════════════════════════════════ */

.notification-bell-container { position: relative; }

.notification-bell {
  position: relative;
  background: transparent;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
  min-width: 44px;
  min-height: 44px;
}

.notification-bell:hover { background: var(--color-bg); color: var(--color-text); }
.notification-bell--active { background: rgba(0,75,156,0.1); color: var(--color-primary); }
.notification-bell:focus { outline: 2px solid var(--color-primary); outline-offset: 2px; }

.bell-icon { display: block; }

/* ═══════════════════════════════════════════════════════ */
/* BADGE                                                   */
/* ═══════════════════════════════════════════════════════ */

.bell-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  color: white;
  font-size: 10px;
  font-weight: var(--font-bold);
  line-height: 1;
  padding: 0 5px;
  border-radius: 999px;
  min-width: 20px;
  height: 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-surface);
  letter-spacing: 0;
  transition: background 300ms ease, box-shadow 300ms ease;
}

/* 🔴 Souscription — rouge vif, pulse fort */
.bell-badge--subscription {
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  box-shadow: 0 2px 8px rgba(220,38,38,0.6);
  animation: pulse-subscription 1.8s ease-in-out infinite;
}

/* 🟠 Autre notif non lue — orange, pulse doux */
.bell-badge--other {
  background: linear-gradient(135deg, #F97316 0%, #EA580C 100%);
  box-shadow: 0 2px 6px rgba(234,88,12,0.5);
  animation: pulse-other 2s ease-in-out infinite;
}

/* Le badge n'est affiché que lorsqu'il y a des notifications non lues (v-if="hasUnread") */

/* ═══════════════════════════════════════════════════════ */
/* PANEL                                                   */
/* ═══════════════════════════════════════════════════════ */

.notification-panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  width: 420px;
  max-height: 600px;
  z-index: 300;
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-xl);
  animation: slideDown var(--transition-normal) ease;
}

.notification-backdrop {
  position: fixed;
  inset: 0;
  z-index: 250;
  background: transparent;
}

/* ═══════════════════════════════════════════════════════ */
/* ANIMATIONS                                              */
/* ═══════════════════════════════════════════════════════ */

@keyframes pulse-subscription {
  0%, 100% {
    box-shadow: 0 2px 8px rgba(220,38,38,0.6), 0 0 0 0 rgba(220,38,38,0.5);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 2px 8px rgba(220,38,38,0.6), 0 0 0 8px rgba(220,38,38,0);
    transform: scale(1.08);
  }
}

@keyframes pulse-other {
  0%, 100% { box-shadow: 0 2px 6px rgba(234,88,12,0.5), 0 0 0 0 rgba(234,88,12,0.4); }
  50%       { box-shadow: 0 2px 6px rgba(234,88,12,0.5), 0 0 0 6px rgba(234,88,12,0); }
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.notification-panel-enter-active,
.notification-panel-leave-active { transition: all var(--transition-normal); }
.notification-panel-enter-from,
.notification-panel-leave-to     { opacity: 0; transform: translateY(-12px); }

.backdrop-enter-active,
.backdrop-leave-active { transition: opacity var(--transition-normal); }
.backdrop-enter-from,
.backdrop-leave-to     { opacity: 0; }

/* ═══════════════════════════════════════════════════════ */
/* RESPONSIVE                                              */
/* ═══════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .notification-panel { width: calc(100vw - var(--space-4)); max-height: 80vh; }
}

@media (prefers-reduced-motion: reduce) {
  .bell-badge { animation: none; }
  .notification-panel { animation: none; }
  .notification-panel-enter-active,
  .notification-panel-leave-active,
  .backdrop-enter-active,
  .backdrop-leave-active { transition: none; }
}
</style>
