<template>
  <div class="notifications-view">
    <div class="view-header">
      <h2 class="view-title">Notifications</h2>
      <p class="view-desc">Consultez l'historique de vos notifications</p>
    </div>

    <div class="controls-bar">
      <div class="control-group">
        <button 
          v-if="notificationsStore.unreadNotifications.length > 0"
          class="btn btn--secondary"
          @click="notificationsStore.markAllAsRead()"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Tout marquer comme lu
        </button>
        <button 
          v-if="notificationsStore.notifications.length > 0"
          class="btn btn--danger"
          @click="handleDeleteAll()"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          Supprimer tout
        </button>
      </div>

      <div class="filter-group">
        <select v-model="filterType" class="filter-select">
          <option value="">Tous les types</option>
          <option value="prospect">Prospects</option>
          <option value="subscription">Souscriptions</option>
          <option value="payment">Paiements</option>
          <option value="system">Système</option>
        </select>
      </div>
    </div>

    <div class="notifications-container">
      <div v-if="notificationsStore.loading" class="loading-state">
        <div class="loader-spin"></div>
        <span>Chargement…</span>
      </div>

      <template v-else-if="filteredNotifications.length > 0">
        <div class="notifications-list">
          <div 
            v-for="notif in filteredNotifications"
            :key="notif.id"
            class="notification-card"
            :class="{ 'notification-card--unread': !notif.isRead }"
          >
            <div class="card-icon" :class="`card-icon--${notif.type}`">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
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

            <div class="card-content">
              <div class="content-top">
                <h3 class="card-title">{{ notif.title }}</h3>
                <span class="card-type" :class="`card-type--${notif.type}`">{{ typeLabel(notif.type) }}</span>
              </div>
              <p class="card-message">{{ notif.message }}</p>
              <p class="card-time">{{ formatDateTime(notif.createdAt) }}</p>
            </div>

            <div class="card-actions">
              <button 
                v-if="!notif.isRead"
                class="action-btn action-btn--read"
                @click="notificationsStore.markAsRead(notif.id)"
                title="Marquer comme lu"
                type="button"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </button>
              <button 
                class="action-btn action-btn--delete"
                @click="notificationsStore.deleteNotification(notif.id)"
                title="Supprimer"
                type="button"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pagination">
          <button 
            class="page-btn"
            :disabled="currentPage === 1"
            @click="currentPage = 1"
            type="button"
          >
            ‹‹
          </button>
          <button 
            class="page-btn"
            :disabled="currentPage === 1"
            @click="currentPage--"
            type="button"
          >
            ‹
          </button>

          <button 
            v-for="pg in pagesToShow"
            :key="pg"
            class="page-btn"
            :class="{ 'page-btn--active': pg === currentPage }"
            @click="currentPage = pg"
            type="button"
          >
            {{ pg }}
          </button>

          <button 
            class="page-btn"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
            type="button"
          >
            ›
          </button>
          <button 
            class="page-btn"
            :disabled="currentPage === totalPages"
            @click="currentPage = totalPages"
            type="button"
          >
            ››
          </button>
        </div>
      </template>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        <p>Aucune notification</p>
        <p v-if="filterType" class="empty-sub">Essayez de modifier les filtres</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { usePartnerNotificationsStore } from '@/stores/partner-notifications.store';

const notificationsStore = usePartnerNotificationsStore();
const filterType = ref('');
const currentPage = ref(1);

const pageSize = 10;

const filteredNotifications = computed(() => {
  let notifications = [...notificationsStore.notifications];

  if (filterType.value) {
    notifications = notifications.filter(n => n.type === filterType.value);
  }

  return notifications;
});

const totalPages = computed(() => {
  return Math.ceil((notificationsStore.total || 0) / pageSize);
});

const pagesToShow = computed(() => {
  const pages: number[] = [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(totalPages.value, currentPage.value + 2);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
});

const typeLabel = (type: string) => {
  const labels: Record<string, string> = {
    prospect: 'Prospect',
    subscription: 'Souscription',
    payment: 'Paiement',
    system: 'Système',
    message: 'Message',
  };
  return labels[type] || type;
};

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const handleDeleteAll = async () => {
  if (confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) {
    await notificationsStore.deleteAllNotifications();
  }
};

onMounted(() => {
  notificationsStore.fetchNotifications(1, 20);
});
</script>

<style scoped>
.notifications-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding: var(--space-6);
}

.view-header {
  margin-bottom: var(--space-2);
}

.view-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0 0 var(--space-2) 0;
  line-height: var(--leading-snug);
}

.view-desc {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  margin: 0;
}

.controls-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.control-group,
.filter-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  border: none;
  border-radius: var(--radius-lg);
  cursor: pointer;
  font-family: var(--font-sans);
  transition: all var(--transition-fast);
}

.btn--secondary {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn--secondary:hover {
  background: var(--color-border);
}

.btn--danger {
  background: #FEE2E2;
  color: #DC2626;
}

.btn--danger:hover {
  background: #FECACA;
}

.filter-select {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font-family: var(--font-sans);
  transition: border-color var(--transition-fast);
}

.filter-select:hover,
.filter-select:focus {
  border-color: var(--color-primary);
  outline: none;
}

.notifications-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-12);
  text-align: center;
  color: var(--color-text-muted);
}

.loader-spin {
  width: 40px;
  height: 40px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.notification-card {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  transition: all var(--transition-fast);
}

.notification-card:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.notification-card--unread {
  background: rgba(0, 75, 156, 0.02);
  border-color: rgba(0, 75, 156, 0.2);
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  color: white;
}

.card-icon--prospect { background: rgba(59, 130, 246, 0.2); color: #3B82F6; }
.card-icon--subscription { background: rgba(16, 185, 129, 0.2); color: #10B981; }
.card-icon--payment { background: rgba(251, 146, 60, 0.2); color: #EA580C; }
.card-icon--system { background: rgba(148, 163, 184, 0.2); color: #64748B; }

.card-content {
  flex: 1;
  min-width: 0;
}

.content-top {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.card-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  margin: 0;
}

.card-type {
  display: inline-block;
  padding: 2px 10px;
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  background: var(--color-bg);
  color: var(--color-text-muted);
  border-radius: 999px;
}

.card-type--prospect { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
.card-type--subscription { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.card-type--payment { background: rgba(251, 146, 60, 0.1); color: #EA580C; }

.card-message {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  margin: 0 0 var(--space-2) 0;
  line-height: var(--leading-normal);
}

.card-time {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 0;
  opacity: 0.7;
}

.card-actions {
  display: flex;
  gap: var(--space-1);
  flex-shrink: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.action-btn--read { }
.action-btn--delete { }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-4);
  margin-top: var(--space-4);
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  font-family: var(--font-sans);
  transition: all var(--transition-fast);
}

.page-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: white;
}

.page-btn--active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-12);
  text-align: center;
  color: var(--color-text-muted);
}

.empty-state svg {
  opacity: 0.5;
}

.empty-state p {
  font-size: var(--text-sm);
  margin: 0;
}

.empty-sub {
  font-size: var(--text-xs);
  opacity: 0.7;
}
</style>
