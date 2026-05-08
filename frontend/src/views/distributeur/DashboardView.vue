<template>
  <div class="dist-dashboard">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon stat-icon--blue">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/><polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Contrats actifs</p>
          <p class="stat-value">{{ stats?.contratsTotal ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--green">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
            <polyline points="17 6 23 6 23 12"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Contrats ce mois</p>
          <p class="stat-value">{{ stats?.contratsMonth ?? '—' }}</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--indigo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div class="stat-body">
          <p class="stat-label">Clients</p>
          <p class="stat-value">{{ stats?.clientsTotal ?? '—' }}</p>
        </div>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loader" /><span>Chargement…</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { distributeurService, type DistributeurStats } from '@/services/distributeur.service';

const stats = ref<DistributeurStats | null>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await distributeurService.getStats();
    stats.value = res.data;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.dist-dashboard { display: grid; gap: var(--space-6); }

.stats-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-4);
}

.stat-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); padding: var(--space-5);
  display: flex; align-items: center; gap: var(--space-4);
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 48px; height: 48px; border-radius: var(--radius-lg);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-icon--blue   { background: rgba(37,99,235,0.1); color: #2563EB; }
.stat-icon--green  { background: rgba(16,185,129,0.1); color: #059669; }
.stat-icon--indigo { background: rgba(99,102,241,0.1); color: #6366F1; }

.stat-label { margin: 0 0 4px 0; font-size: var(--text-sm); color: var(--color-text-secondary); }
.stat-value { margin: 0; font-size: var(--text-2xl); font-weight: var(--font-bold); color: var(--color-text); }

.loading-state {
  display: flex; align-items: center; gap: var(--space-3);
  color: var(--color-text-secondary); font-size: var(--text-sm);
}
.loader {
  width: 20px; height: 20px;
  border: 2px solid var(--gray-200); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
