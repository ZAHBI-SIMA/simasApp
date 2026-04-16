<template>
  <div class="admin-dashboard">
    <section class="dashboard-hero">
      <div>
        <p class="eyebrow">Résumé</p>
        <h1>Tableau de bord administrateur</h1>
        <p class="subtitle">
          Vue d'ensemble des indicateurs clés de l'espace back-office.
        </p>
      </div>
    </section>

    <section class="stats-section" v-if="!loading">
      <div class="stats-grid">
        <div class="stat-card" v-for="card in cards" :key="card.label" :style="{ '--accent': card.color }">
          <div class="stat-card-top">
            <span class="stat-icon">{{ card.icon }}</span>
            <span class="stat-label">{{ card.label }}</span>
          </div>
          <strong class="stat-value">{{ card.value }}</strong>
          <p class="stat-help">{{ card.help }}</p>
        </div>
      </div>
    </section>

    <section class="loading-state" v-if="loading">
      <div class="loading-card">
        <div class="loader" />
        <p>Chargement des statistiques...</p>
      </div>
    </section>

    <section class="notice" v-if="error">
      <p>{{ error }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { adminService, type AdminStats } from '@/services/admin.service';

const loading = ref(true);
const error = ref('');
const stats = ref<AdminStats | null>(null);

const cards = computed(() => {
  if (!stats.value) return [];

  return [
    {
      label: 'Produits',
      value: stats.value.products,
      help: 'Produits actifs disponibles sur le site vitrine.',
      icon: '🛡️',
      color: '#F97316',
    },
    {
      label: 'Formules',
      value: stats.value.formulas,
      help: 'Ensemble des formules enregistrées pour les produits.',
      icon: '📄',
      color: '#2563EB',
    },
    {
      label: 'Souscriptions',
      value: stats.value.subscriptions,
      help: 'Dossiers de souscription enregistrés.',
      icon: '📋',
      color: '#10B981',
    },
    {
      label: 'Sinistres',
      value: stats.value.claims,
      help: 'Déclarations de sinistres reçues.',
      icon: '⚠️',
      color: '#EF4444',
    },
    {
      label: 'Clients',
      value: stats.value.clients,
      help: 'Clients actifs dans la base de données.',
      icon: '👥',
      color: '#8B5CF6',
    },
    {
      label: 'Admins',
      value: stats.value.admins,
      help: 'Utilisateurs back-office actifs.',
      icon: '🔑',
      color: '#F59E0B',
    },
  ];
});

const loadStats = async () => {
  loading.value = true;
  error.value = '';

  try {
    const res = await adminService.getStats();
    stats.value = res.data;
  } catch (err: any) {
    error.value = err.message || 'Impossible de charger les statistiques';
  } finally {
    loading.value = false;
  }
};

onMounted(loadStats);
</script>

<style scoped>
.admin-dashboard {
  display: grid;
  gap: var(--space-8);
}

.dashboard-hero {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-8);
}

.eyebrow {
  display: inline-flex;
  padding: var(--space-1) var(--space-3);
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: var(--space-3);
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 2.5vw, 2.75rem);
  color: var(--color-text);
}

.subtitle {
  margin-top: var(--space-4);
  color: var(--color-text-secondary);
  max-width: 42rem;
}

.stats-section {
  display: grid;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
}

.stat-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.stat-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.05);
  font-size: 1.25rem;
}

.stat-label {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.stat-value {
  font-size: 2.5rem;
  color: var(--color-text);
  margin: 0;
}

.stat-help {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  line-height: 1.6;
}

.loading-state {
  display: flex;
  justify-content: center;
}

.loading-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-8);
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
}

.loader {
  width: 30px;
  height: 30px;
  border: 4px solid rgba(15, 23, 42, 0.15);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.notice {
  padding: var(--space-6);
  background: var(--red-50);
  color: var(--red-800);
  border: 1px solid var(--red-200);
  border-radius: var(--radius-2xl);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
