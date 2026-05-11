<template>
  <div class="notification-center">
    <!-- Header -->
    <div class="notif-header">
      <h2 class="notif-title">Notifications</h2>
      <div class="notif-actions">
        <button
          v-if="notificationsStore.unreadCount > 0"
          class="notif-btn notif-btn--mark-read"
          @click="handleMarkAllAsRead"
          :aria-label="`Marquer les ${notificationsStore.unreadCount} notifications comme lues`"
        >
          Marquer tout comme lu
        </button>
        <button
          v-if="notificationsStore.notifications.length > 0"
          class="notif-btn notif-btn--delete"
          @click="handleDeleteAll"
          :aria-label="'Supprimer toutes les notifications'"
        >
          Supprimer tout
        </button>
        <button
          class="notif-close"
          @click="$emit('close')"
          aria-label="Fermer les notifications"
          type="button"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="notificationsStore.loading" class="notif-loading">
      <SLoader />
    </div>

    <!-- Error State -->
    <div v-else-if="notificationsStore.error" class="notif-empty notif-empty--error">
      <p class="notif-empty-icon">⚠️</p>
      <p class="notif-empty-text">Erreur de chargement</p>
      <p class="notif-empty-desc">{{ notificationsStore.error }}</p>
      <button class="notif-retry-btn" @click="notificationsStore.fetchNotifications()" type="button">
        Réessayer
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="notificationsStore.notifications.length === 0" class="notif-empty">
      <p class="notif-empty-icon">🔔</p>
      <p class="notif-empty-text">Aucune notification</p>
      <p class="notif-empty-desc">Vous êtes à jour !</p>
    </div>

    <!-- Notifications List -->
    <div v-else class="notif-list">
      <div
        v-for="notification in notificationsStore.notifications"
        :key="notification.id"
        :class="['notif-item', { 'notif-item--unread': !notification.isRead }]"
        role="article"
        :aria-label="`Notification: ${notification.title}`"
      >
        <!-- Type Icon -->
        <div class="notif-icon" :class="`notif-icon--${notification.type}`">
          {{ getTypeIcon(notification.type) }}
        </div>

        <!-- Content -->
        <div class="notif-content">
          <p class="notif-item-title">{{ notification.title }}</p>
          <p class="notif-item-message">{{ notification.message }}</p>
          <p class="notif-item-time">{{ formatTime(notification.createdAt) }}</p>
        </div>

        <!-- Status Badge -->
        <div
          v-if="!notification.isRead"
          class="notif-unread-badge"
          aria-label="Non lue"
        />

        <!-- Actions -->
        <div class="notif-item-actions">
          <button
            v-if="!notification.isRead"
            class="notif-item-btn notif-item-btn--read"
            @click="handleMarkAsRead(notification.id)"
            :aria-label="`Marquer comme lue: ${notification.title}`"
            title="Marquer comme lue"
          >
            ✓
          </button>
          <router-link
            v-if="notification.link"
            :to="notification.link"
            class="notif-item-btn notif-item-btn--link"
            @click="$emit('close')"
            :aria-label="`Accéder à: ${notification.title}`"
            title="Accéder"
          >
            →
          </router-link>
          <button
            class="notif-item-btn notif-item-btn--delete"
            @click="handleDelete(notification.id)"
            :aria-label="`Supprimer: ${notification.title}`"
            title="Supprimer"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination (if needed) -->
    <div v-if="notificationsStore.total > notificationsStore.limit" class="notif-pagination">
      <button
        v-if="notificationsStore.offset > 0"
        class="pagination-btn"
        @click="loadPrevious"
        aria-label="Notifications précédentes"
      >
        ← Précédent
      </button>
      <span class="pagination-info">
        {{ notificationsStore.offset + 1 }} -
        {{ Math.min(notificationsStore.offset + notificationsStore.limit, notificationsStore.total) }}
        / {{ notificationsStore.total }}
      </span>
      <button
        v-if="notificationsStore.offset + notificationsStore.limit < notificationsStore.total"
        class="pagination-btn"
        @click="loadNext"
        aria-label="Notifications suivantes"
      >
        Suivant →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useNotificationsStore } from '@/stores/notifications.store';
import SLoader from '@/components/ui/SLoader.vue';

defineEmits<{ close: [] }>();

const notificationsStore = useNotificationsStore();

const getTypeIcon = (type: string): string => {
  const icons: Record<string, string> = {
    claim: '📋',
    subscription: '📄',
    user: '👤',
    system: '⚙️',
    message: '💬',
  };
  return icons[type] || '🔔';
};

const formatTime = (datetime: string): string => {
  const date = new Date(datetime);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'À l\'instant';
  if (diffMins < 60) return `Il y a ${diffMins}m`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 7) return `Il y a ${diffDays}j`;

  return date.toLocaleDateString('fr-FR');
};

const handleMarkAsRead = async (id: string) => {
  await notificationsStore.markAsRead(id);
};

const handleMarkAllAsRead = async () => {
  await notificationsStore.markAllAsRead();
};

const handleDelete = async (id: string) => {
  await notificationsStore.deleteNotification(id);
};

const handleDeleteAll = async () => {
  if (confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) {
    await notificationsStore.deleteAllNotifications();
  }
};

const loadNext = () => {
  notificationsStore.fetchNotifications(
    notificationsStore.limit,
    notificationsStore.offset + notificationsStore.limit
  );
};

const loadPrevious = () => {
  notificationsStore.fetchNotifications(
    notificationsStore.limit,
    Math.max(0, notificationsStore.offset - notificationsStore.limit)
  );
};

onMounted(() => {
  notificationsStore.fetchNotifications();
});
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════════ */
/* NOTIFICATION CENTER LAYOUT */
/* ═════════════════════════════════════════════════════════════════════════════ */

.notification-center {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  animation: slideUp var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* HEADER */
/* ═════════════════════════════════════════════════════════════════════════════ */

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, transparent 0%, rgba(81, 174, 226, 0.05) 100%);
}

.notif-title {
  margin: 0;
  padding: 0;
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  line-height: var(--leading-snug);
}

.notif-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.notif-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.notif-btn:hover {
  background: var(--color-bg);
  color: var(--color-text);
  border-color: var(--color-primary);
}

.notif-btn--mark-read {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.notif-btn--delete {
  color: var(--color-error);
  border-color: var(--color-error);
}

.notif-close {
  background: transparent;
  border: none;
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.notif-close:hover {
  background: var(--color-bg);
  color: var(--color-text);
}

.notif-close:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* CONTENT AREA */
/* ═════════════════════════════════════════════════════════════════════════════ */

.notif-loading,
.notif-empty {
  padding: var(--space-12);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  flex: 1;
  justify-content: center;
}

.notif-empty-icon {
  font-size: 3rem;
  margin: 0;
  line-height: 1;
}

.notif-empty-text {
  margin: 0;
  padding: 0;
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.notif-empty-desc {
  margin: 0;
  padding: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  text-align: center;
  max-width: 260px;
}

.notif-empty--error .notif-empty-text {
  color: var(--color-error, #DC2626);
}

.notif-retry-btn {
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: background var(--transition-fast);
  font-family: inherit;
}
.notif-retry-btn:hover { background: var(--color-primary-hover, #003a7a); }

/* ═════════════════════════════════════════════════════════════════════════════ */
/* NOTIFICATIONS LIST */
/* ═════════════════════════════════════════════════════════════════════════════ */

.notif-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
  transition: all var(--transition-fast);
  position: relative;
}

.notif-item:last-child {
  border-bottom: none;
}

.notif-item:hover {
  background: var(--color-bg);
}

.notif-item--unread {
  background: rgba(81, 174, 226, 0.03);
  border-left: 3px solid var(--color-primary);
  padding-left: calc(var(--space-5) - 3px);
}

.notif-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-lg);
  font-size: 1.25rem;
  background: var(--color-bg);
}

.notif-icon--claim {
  background: rgba(81, 174, 226, 0.1);
}

.notif-icon--subscription {
  background: rgba(81, 174, 226, 0.1);
}

.notif-icon--user {
  background: rgba(249, 115, 22, 0.1);
}

.notif-icon--system {
  background: rgba(59, 130, 246, 0.1);
}

.notif-icon--message {
  background: rgba(16, 185, 129, 0.1);
}

.notif-content {
  flex: 1;
  min-width: 0;
}

.notif-item-title {
  margin: 0 0 var(--space-1) 0;
  padding: 0;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  line-height: var(--leading-snug);
}

.notif-item-message {
  margin: 0 0 var(--space-1) 0;
  padding: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-normal);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-item-time {
  margin: 0;
  padding: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  line-height: var(--leading-tight);
}

.notif-unread-badge {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
}

.notif-item-actions {
  display: flex;
  gap: var(--space-2);
  flex-shrink: 0;
}

.notif-item-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  min-width: 32px;
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.notif-item-btn:hover {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.notif-item-btn--read {
  color: var(--color-success);
  border-color: var(--color-success);
}

.notif-item-btn--read:hover {
  background: var(--color-success);
}

.notif-item-btn--link {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.notif-item-btn--link:hover {
  background: var(--color-primary);
}

.notif-item-btn--delete {
  color: var(--color-error);
  border-color: var(--color-error);
}

.notif-item-btn--delete:hover {
  background: var(--color-error);
  border-color: var(--color-error);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* PAGINATION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.notif-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
  background: var(--color-bg);
}

.pagination-btn {
  background: transparent;
  border: 1px solid var(--color-primary);
  color: var(--color-primary);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.pagination-btn:hover {
  background: var(--color-primary);
  color: white;
}

.pagination-info {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  white-space: nowrap;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(32px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .notification-center {
    animation: none;
  }
}
</style>
