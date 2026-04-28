<template>
  <div class="notifications-dropdown">
    <!-- Bell icon with badge -->
    <button 
      class="notifications-bell"
      @click="showDropdown = !showDropdown"
      :class="{ 'bell--active': showDropdown }"
      :aria-label="`${notificationsStore.unreadCount} notifications non lues`"
      type="button"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
      <span v-if="notificationsStore.unreadCount > 0" class="badge">
        {{ notificationsStore.unreadCount > 99 ? '99+' : notificationsStore.unreadCount }}
      </span>
    </button>

    <!-- Dropdown panel -->
    <Transition name="slide-fade">
      <div v-if="showDropdown" class="dropdown-panel">
        <div class="dropdown-header">
          <h3 class="dropdown-title">Notifications</h3>
          <button 
            v-if="notificationsStore.unreadNotifications.length > 0"
            class="mark-all-btn"
            @click="handleMarkAllRead"
            type="button"
          >
            Tout marquer comme lu
          </button>
        </div>

        <div class="dropdown-content">
          <div v-if="notificationsStore.loading" class="loading-state">
            <div class="loader-spin"></div>
            <span>Chargement…</span>
          </div>

          <template v-else-if="notificationsStore.notifications.length > 0">
            <div 
              v-for="notif in notificationsStore.notifications.slice(0, 5)"
              :key="notif.id"
              class="notification-item"
              :class="{ 'notification-item--unread': !notif.isRead }"
              @click="handleNotificationClick(notif)"
            >
              <div class="notif-icon" :class="`notif-icon--${notif.type}`">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <template v-if="notif.type === 'prospect'">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  </template>
                  <template v-else-if="notif.type === 'subscription'">
                    <path d="M9 12h6m-3-3v6M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10z"/>
                  </template>
                  <template v-else-if="notif.type === 'payment'">
                    <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
                  </template>
                  <template v-else>
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </template>
                </svg>
              </div>

              <div class="notif-content">
                <p class="notif-title">{{ notif.title }}</p>
                <p class="notif-message">{{ notif.message }}</p>
                <p class="notif-time">{{ formatTime(notif.createdAt) }}</p>
              </div>

              <div class="notif-actions">
                <button 
                  v-if="!notif.isRead"
                  class="action-btn action-btn--read"
                  @click.stop="handleMarkRead(notif.id)"
                  title="Marquer comme lu"
                  type="button"
                >
                  ✓
                </button>
                <button 
                  class="action-btn action-btn--delete"
                  @click.stop="handleDelete(notif.id)"
                  title="Supprimer"
                  type="button"
                >
                  ✕
                </button>
              </div>
            </div>
          </template>

          <div v-else class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="32" height="32">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <p>Aucune notification</p>
          </div>
        </div>

        <div v-if="notificationsStore.notifications.length > 5" class="dropdown-footer">
          <RouterLink to="/partenaire/notifications" class="see-all-link">
            Voir toutes les notifications
          </RouterLink>
        </div>
      </div>
    </Transition>

    <!-- Click outside to close -->
    <div 
      v-if="showDropdown" 
      class="dropdown-overlay"
      @click="showDropdown = false"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { RouterLink } from 'vue-router';
import { usePartnerNotificationsStore } from '@/stores/partner-notifications.store';

const notificationsStore = usePartnerNotificationsStore();
const showDropdown = ref(false);

const handleNotificationClick = async (notif: any) => {
  if (!notif.isRead) {
    await notificationsStore.markAsRead(notif.id);
  }
  if (notif.link) {
    window.location.href = notif.link;
  }
};

const handleMarkRead = async (id: string) => {
  await notificationsStore.markAsRead(id);
};

const handleDelete = async (id: string) => {
  await notificationsStore.deleteNotification(id);
};

const handleMarkAllRead = async () => {
  await notificationsStore.markAllAsRead();
  showDropdown.value = false;
};

const formatTime = (date: string) => {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'À l\'instant';
  if (minutes < 60) return `Il y a ${minutes}m`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7) return `Il y a ${days}j`;
  return d.toLocaleDateString('fr-FR');
};

onMounted(() => {
  notificationsStore.fetchNotifications(1, 5);
  // Refresh every 30 seconds
  const interval = setInterval(() => {
    notificationsStore.updateUnreadCount();
  }, 30000);
  onUnmounted(() => clearInterval(interval));
});
</script>

<style scoped>
.notifications-dropdown { position: relative; }

.notifications-bell {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.notifications-bell:hover {
  background: var(--color-bg);
  border-color: var(--color-primary);
}

.notifications-bell.bell--active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.badge {
  position: absolute;
  top: -8px;
  right: -8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #DC2626;
  color: white;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  border: 2px solid var(--color-surface);
}

.dropdown-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 360px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  z-index: 1000;
  overflow: hidden;
}

.dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
}

.dropdown-title {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0;
}

.mark-all-btn {
  padding: 4px 8px;
  font-size: var(--text-xs);
  color: var(--color-primary);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.mark-all-btn:hover { opacity: 0.8; }

.dropdown-content {
  max-height: 400px;
  overflow-y: auto;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8);
  text-align: center;
  color: var(--color-text-muted);
}

.loader-spin {
  width: 32px;
  height: 32px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.notification-item {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.notification-item:hover { background: var(--color-bg); }

.notification-item--unread {
  background: rgba(0, 75, 156, 0.05);
}

.notif-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  color: white;
}

.notif-icon--prospect { background: rgba(59, 130, 246, 0.2); color: #3B82F6; }
.notif-icon--subscription { background: rgba(16, 185, 129, 0.2); color: #10B981; }
.notif-icon--payment { background: rgba(251, 146, 60, 0.2); color: #EA580C; }
.notif-icon--system { background: rgba(148, 163, 184, 0.2); color: #64748B; }

.notif-content {
  flex: 1;
  min-width: 0;
}

.notif-title {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0 0 2px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notif-message {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 0 0 4px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-time {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 0;
  opacity: 0.7;
}

.notif-actions {
  display: flex;
  gap: var(--space-1);
  flex-shrink: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-md);
  border: none;
  background: var(--color-bg);
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: var(--text-xs);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: var(--color-primary);
  color: white;
}

.action-btn--read { }
.action-btn--delete { }

.dropdown-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-3);
  border-top: 1px solid var(--color-border);
  background: var(--color-bg);
}

.see-all-link {
  font-size: var(--text-sm);
  color: var(--color-primary);
  text-decoration: none;
  font-weight: var(--font-semibold);
  transition: opacity var(--transition-fast);
}

.see-all-link:hover { opacity: 0.8; }

.dropdown-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all var(--transition-normal);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
