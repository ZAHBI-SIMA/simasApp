<template>
  <div class="notif-center">

    <!-- ── Header ──────────────────────────────────────────────────────────── -->
    <div class="notif-header">
      <h2 class="notif-title">Notifications</h2>
      <div class="notif-header-actions">
        <button
          v-if="ns.unreadCount.value > 0"
          class="notif-btn notif-btn--read"
          @click="ns.markAllAsRead()"
          type="button"
        >
          Tout marquer comme lu
        </button>
        <button
          v-if="ns.notifications.value.length > 0"
          class="notif-btn notif-btn--delete"
          @click="handleDeleteAll"
          type="button"
        >
          Supprimer tout
        </button>
        <button class="notif-close-btn" @click="$emit('close')" aria-label="Fermer" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- ── Loading ─────────────────────────────────────────────────────────── -->
    <div v-if="ns.loading.value" class="notif-state">
      <div class="notif-spinner"></div>
      <p>Chargement…</p>
    </div>

    <!-- ── Empty ──────────────────────────────────────────────────────────── -->
    <div v-else-if="!ns.notifications.value.length" class="notif-state notif-state--empty">
      <div class="notif-empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
      </div>
      <p class="notif-empty-text">Aucune notification</p>
      <p class="notif-empty-sub">Vous êtes à jour !</p>
    </div>

    <!-- ── List ───────────────────────────────────────────────────────────── -->
    <div v-else class="notif-list">
      <div
        v-for="n in ns.notifications.value"
        :key="n.id"
        :class="['notif-item', { 'notif-item--unread': !n.isRead }]"
      >
        <!-- Icon -->
        <div :class="['notif-icon', `notif-icon--${n.type}`]">
          <!-- claim / sinistre -->
          <svg v-if="n.type === 'claim'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          <!-- subscription -->
          <svg v-else-if="n.type === 'subscription'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 12h6m-3-3v6M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
          </svg>
          <!-- prospect -->
          <svg v-else-if="n.type === 'prospect'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <!-- payment -->
          <svg v-else-if="n.type === 'payment'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
          <!-- user -->
          <svg v-else-if="n.type === 'user'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          <!-- message -->
          <svg v-else-if="n.type === 'message'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <!-- system / default -->
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </div>

        <!-- Content -->
        <div class="notif-content">
          <p class="notif-item-title">{{ n.title }}</p>
          <p class="notif-item-message">{{ n.message }}</p>
          <p class="notif-item-time">{{ formatTime(n.createdAt) }}</p>
        </div>

        <!-- Unread dot -->
        <div v-if="!n.isRead" class="notif-unread-dot" aria-label="Non lue"></div>

        <!-- Actions -->
        <div class="notif-item-actions">
          <button v-if="!n.isRead" class="item-btn item-btn--read"
            @click="ns.markAsRead(n.id)" title="Marquer comme lue" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
          <router-link v-if="n.link" :to="n.link" class="item-btn item-btn--link"
            @click="$emit('close')" title="Accéder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </router-link>
          <button class="item-btn item-btn--delete"
            @click="ns.deleteNotification(n.id)" title="Supprimer" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- ── Pagination ─────────────────────────────────────────────────────── -->
    <div v-if="ns.total.value > 0 && (ns.hasPrev.value || ns.hasNext.value)" class="notif-pagination">
      <button class="page-btn" :disabled="!ns.hasPrev.value" @click="ns.loadPrev()" type="button">
        ← Précédent
      </button>
      <span class="page-label">{{ ns.paginationLabel.value }}</span>
      <button class="page-btn" :disabled="!ns.hasNext.value" @click="ns.loadNext()" type="button">
        Suivant →
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAppNotifications } from '@/composables/useAppNotifications';

defineEmits<{ close: [] }>();

const ns = useAppNotifications();

function formatTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const j = Math.floor(diff / 86400000);
  if (m < 1)  return 'À l\'instant';
  if (m < 60) return `Il y a ${m}m`;
  if (h < 24) return `Il y a ${h}h`;
  if (j < 7)  return `Il y a ${j}j`;
  return new Date(d).toLocaleDateString('fr-FR');
}

async function handleDeleteAll() {
  if (confirm('Supprimer toutes les notifications ?')) {
    await ns.deleteAllNotifications();
  }
}

onMounted(() => ns.fetchNotifications());
</script>

<style scoped>
.notif-center {
  display: flex; flex-direction: column;
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  max-height: 600px;
}

/* ── Header ── */
.notif-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-5) var(--space-5) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, transparent 0%, rgba(81,174,226,0.05) 100%);
  flex-shrink: 0;
}
.notif-title { margin: 0; font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-primary); }
.notif-header-actions { display: flex; align-items: center; gap: var(--space-2); }
.notif-btn {
  padding: var(--space-1) var(--space-3); border-radius: var(--radius-lg);
  font-size: var(--text-xs); font-weight: var(--font-medium); cursor: pointer;
  border: 1px solid var(--color-border); background: transparent;
  color: var(--color-text-muted); transition: all var(--transition-fast); white-space: nowrap;
}
.notif-btn--read  { color: var(--color-primary); border-color: var(--color-primary); }
.notif-btn--read:hover  { background: var(--color-primary); color: white; }
.notif-btn--delete { color: #dc2626; border-color: #fca5a5; }
.notif-btn--delete:hover { background: #dc2626; color: white; border-color: #dc2626; }
.notif-close-btn {
  width: 30px; height: 30px; border-radius: var(--radius-md);
  border: none; background: var(--color-bg); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--color-text-muted); transition: background var(--transition-fast);
}
.notif-close-btn svg { width: 14px; height: 14px; }
.notif-close-btn:hover { background: var(--color-border); color: var(--color-text); }

/* ── States ── */
.notif-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12);
  text-align: center; color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.notif-spinner {
  width: 32px; height: 32px;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.notif-empty-icon { color: var(--color-border); }
.notif-empty-icon svg { width: 48px; height: 48px; }
.notif-empty-text { font-size: var(--text-lg); font-weight: var(--font-semibold); color: var(--color-text); margin: 0; }
.notif-empty-sub  { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; }

/* ── List ── */
.notif-list { flex: 1; overflow-y: auto; }
.notif-item {
  display: flex; align-items: flex-start; gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
  transition: background var(--transition-fast); position: relative;
}
.notif-item:last-child { border-bottom: none; }
.notif-item:hover { background: var(--color-bg); }
.notif-item--unread {
  background: rgba(81,174,226,.03);
  border-left: 3px solid var(--color-primary);
  padding-left: calc(var(--space-5) - 3px);
}

/* Icon */
.notif-icon {
  flex-shrink: 0; width: 40px; height: 40px;
  border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center;
  background: var(--color-bg);
}
.notif-icon svg { width: 18px; height: 18px; }
.notif-icon--claim        { background: rgba(81,174,226,.1);  color: #0284c7; }
.notif-icon--subscription { background: rgba(16,185,129,.1);  color: #059669; }
.notif-icon--prospect     { background: rgba(59,130,246,.1);  color: #2563eb; }
.notif-icon--payment      { background: rgba(251,146,60,.1);  color: #ea580c; }
.notif-icon--user         { background: rgba(168,85,247,.1);  color: #7c3aed; }
.notif-icon--message      { background: rgba(16,185,129,.1);  color: #059669; }
.notif-icon--system       { background: rgba(100,116,139,.1); color: #475569; }

/* Content */
.notif-content { flex: 1; min-width: 0; }
.notif-item-title   { margin: 0 0 2px; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); line-height: 1.3; }
.notif-item-message { margin: 0 0 4px; font-size: var(--text-xs); color: var(--color-text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.notif-item-time    { margin: 0; font-size: var(--text-xs); color: var(--color-text-muted); opacity: .7; }
.notif-unread-dot   { flex-shrink: 0; width: 8px; height: 8px; border-radius: 50%; background: var(--color-primary); margin-top: 6px; }

/* Item actions */
.notif-item-actions { display: flex; gap: var(--space-1); flex-shrink: 0; }
.item-btn {
  width: 28px; height: 28px; border-radius: var(--radius-md);
  border: 1px solid var(--color-border); background: transparent;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  color: var(--color-text-muted); transition: all var(--transition-fast);
  text-decoration: none;
}
.item-btn svg { width: 12px; height: 12px; }
.item-btn:hover               { background: var(--color-primary); color: white; border-color: var(--color-primary); }
.item-btn--read               { color: #059669; border-color: #6ee7b7; }
.item-btn--read:hover         { background: #059669; border-color: #059669; }
.item-btn--link               { color: var(--color-primary); border-color: #bfdbfe; }
.item-btn--delete             { color: #dc2626; border-color: #fca5a5; }
.item-btn--delete:hover       { background: #dc2626; border-color: #dc2626; }

/* ── Pagination ── */
.notif-pagination {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  border-top: 1px solid var(--color-border); background: var(--color-bg);
  flex-shrink: 0;
}
.page-btn {
  padding: var(--space-1) var(--space-3); border-radius: var(--radius-lg);
  border: 1px solid var(--color-primary); color: var(--color-primary);
  background: transparent; cursor: pointer; font-size: var(--text-xs);
  transition: all var(--transition-fast);
}
.page-btn:hover:not(:disabled) { background: var(--color-primary); color: white; }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-label { font-size: var(--text-xs); color: var(--color-text-muted); }
</style>
