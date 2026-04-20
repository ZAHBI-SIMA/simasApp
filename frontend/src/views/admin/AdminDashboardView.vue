<template>
  <div class="admin-dashboard">
    <!-- Hero Section -->
    <section class="dashboard-hero" aria-labelledby="dashboard-title">
      <div>
        <span class="eyebrow" aria-live="polite">Résumé</span>
        <h1 id="dashboard-title">Tableau de bord administrateur</h1>
        <p class="subtitle">
          Vue d'ensemble des indicateurs clés de l'espace back-office.
        </p>
      </div>
    </section>

    <!-- Stats Grid -->
    <section class="stats-section" v-if="!loading" aria-labelledby="stats-title">
      <h2 id="stats-title" class="sr-only">Statistiques de l'application</h2>
      <div class="stats-grid" role="grid">
        <article 
          class="stat-card" 
          v-for="card in cards" 
          :key="card.label"
          role="gridcell"
          :aria-label="`${card.label}: ${card.value}`"
        >
          <div class="stat-card-header">
            <div class="stat-icon-wrapper" :style="{ '--accent-color': card.color }">
              <span class="stat-icon" aria-hidden="true">{{ card.icon }}</span>
            </div>
            <h3 class="stat-label">{{ card.label }}</h3>
          </div>
          
          <div class="stat-content">
            <strong class="stat-value" aria-label="`Total: ${card.value}`">
              {{ card.value }}
            </strong>
            <p class="stat-help">{{ card.help }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- Loading State -->
    <section class="loading-state" v-if="loading" aria-busy="true" aria-label="Chargement des statistiques">
      <div class="loading-card">
        <div class="loader" aria-hidden="true" />
        <p>Chargement des statistiques...</p>
      </div>
    </section>

    <!-- Error State -->
    <section class="error-state" v-if="error" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="error-message">
        <span class="error-icon" aria-hidden="true">⚠</span>
        <p>{{ error }}</p>
      </div>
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
/* ═════════════════════════════════════════════════════════════════════════════ */
/* LAYOUT & STRUCTURE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.admin-dashboard {
  display: grid;
  gap: var(--space-8);
  animation: fadeIn var(--transition-normal) ease;
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* HERO SECTION */
/* ═════════════════════════════════════════════════════════════════════════════ */

.dashboard-hero {
  background: linear-gradient(135deg, var(--color-surface) 0%, rgba(81, 174, 226, 0.05) 100%);
  border: 1px solid var(--color-border);
  border-bottom: 2px solid var(--color-primary);
  border-radius: var(--radius-2xl);
  padding: var(--space-8);
  box-shadow: var(--shadow-sm);
}

.eyebrow {
  display: inline-flex;
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: var(--space-4);
  line-height: var(--leading-tight);
  border: 1px solid rgba(4, 75, 156, 0.2);
}

#dashboard-title {
  margin: 0;
  padding: 0;
  font-size: clamp(2rem, 2.5vw, 2.75rem);
  color: var(--color-primary);
  font-weight: var(--font-bold);
  line-height: var(--leading-snug);
  letter-spacing: -0.01em;
}

.subtitle {
  margin: var(--space-4) 0 0 0;
  padding: 0;
  color: var(--color-text-secondary);
  max-width: 42rem;
  font-size: var(--text-base);
  line-height: var(--leading-relaxed);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* STATS GRID */
/* ═════════════════════════════════════════════════════════════════════════════ */

.stats-section {
  display: grid;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-6);
  grid-auto-rows: 1fr;
}

.stat-card {
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  transition: all var(--transition-normal);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--accent-color, var(--color-primary));
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.stat-card:hover {
  border-color: var(--accent-color, var(--color-primary));
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.stat-card-header {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  justify-content: space-between;
}

.stat-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  background: rgba(81, 174, 226, 0.1);
  border: 1px solid rgba(81, 174, 226, 0.2);
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.stat-card:hover .stat-icon-wrapper {
  background: var(--accent-color, rgba(81, 174, 226, 0.15));
  transform: scale(1.05);
}

.stat-icon {
  font-size: var(--text-2xl);
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: var(--leading-tight);
}

.stat-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  margin: 0;
  padding: 0;
  line-height: var(--leading-snug);
  flex: 1;
  text-align: right;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.stat-value {
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  margin: 0;
  padding: 0;
  line-height: var(--leading-tight);
  letter-spacing: -0.01em;
}

.stat-help {
  margin: 0;
  padding: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* LOADING STATE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320px;
}

.loading-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-8);
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  max-width: 100%;
  box-shadow: var(--shadow-sm);
}

.loading-card p {
  margin: 0;
  padding: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

.loader {
  width: 32px;
  height: 32px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  flex-shrink: 0;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ERROR STATE */
/* ═════════════════════════════════════════════════════════════════════════════ */

.error-state {
  display: flex;
  justify-content: center;
  padding: var(--space-4);
}

.error-message {
  background: var(--color-error-bg);
  border: 2px solid var(--color-error);
  border-radius: var(--radius-xl);
  padding: var(--space-5) var(--space-6);
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.error-icon {
  font-size: var(--text-2xl);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  line-height: var(--leading-tight);
}

.error-message p {
  margin: 0;
  padding: 0;
  color: var(--color-error);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  font-weight: var(--font-medium);
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ANIMATIONS */
/* ═════════════════════════════════════════════════════════════════════════════ */

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* RESPONSIVE DESIGN */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (max-width: 768px) {
  .admin-dashboard {
    gap: var(--space-6);
  }

  .dashboard-hero {
    padding: var(--space-6);
  }

  #dashboard-title {
    font-size: 1.875rem;
  }

  .subtitle {
    font-size: var(--text-sm);
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }

  .stat-card {
    padding: var(--space-5);
    gap: var(--space-4);
  }

  .loading-state {
    min-height: 240px;
  }

  .loading-card {
    flex-direction: column;
    padding: var(--space-6);
  }
}

/* ═════════════════════════════════════════════════════════════════════════════ */
/* ACCESSIBILITY */
/* ═════════════════════════════════════════════════════════════════════════════ */

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}

@media (prefers-color-scheme: dark) {
  .dashboard-hero {
    background: linear-gradient(135deg, rgba(30, 41, 59, 0.5) 0%, rgba(81, 174, 226, 0.08) 100%);
  }
}

/* Focus visible pour l'accessibilité clavier */
.stat-card:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
