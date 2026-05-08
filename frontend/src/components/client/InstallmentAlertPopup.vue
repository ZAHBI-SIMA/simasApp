<template>
  <Teleport to="body">
    <Transition name="alert-pop">
      <div v-if="visible && installments.length" class="inst-alert-overlay" @click.self="dismiss">
        <div class="inst-alert-card" role="alertdialog" aria-modal="true" aria-labelledby="inst-alert-title">

          <!-- Icône d'alerte -->
          <div class="inst-alert-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="28" height="28">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>

          <!-- Titre -->
          <h3 id="inst-alert-title" class="inst-alert-title">
            ⏰ Échéance de paiement imminente
          </h3>

          <p class="inst-alert-subtitle">
            Vous avez {{ installments.length === 1 ? 'une mensualité' : `${installments.length} mensualités` }}
            à régler dans les 7 prochains jours.
          </p>

          <!-- Liste des mensualités -->
          <div class="inst-alert-list">
            <div
              v-for="inst in installments"
              :key="inst.id"
              :class="['inst-alert-item', inst.daysUntilDue === 0 ? 'inst-alert-item--urgent' : '']"
            >
              <div class="inst-alert-item-left">
                <div class="inst-alert-product">{{ inst.productName }}</div>
                <div class="inst-alert-ref">Contrat {{ inst.contractNumber }}</div>
                <div class="inst-alert-label">
                  {{ inst.monthNumber === 0 ? 'Versement initial' : `Mensualité ${inst.monthNumber}` }}
                </div>
              </div>
              <div class="inst-alert-item-right">
                <div class="inst-alert-amount">{{ fmtCFA(inst.amount) }}</div>
                <div :class="['inst-alert-due', inst.daysUntilDue === 0 ? 'inst-alert-due--today' : '']">
                  {{ inst.daysUntilDue === 0 ? "Aujourd'hui !" : `Dans ${inst.daysUntilDue} jour${inst.daysUntilDue > 1 ? 's' : ''}` }}
                </div>
              </div>
            </div>
          </div>

          <!-- Avertissement suspension -->
          <div class="inst-alert-warning">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>
              En cas de non-paiement à la date d'échéance, <strong>votre couverture sera suspendue</strong> jusqu'à régularisation complète de votre dossier.
            </span>
          </div>

          <!-- Actions -->
          <div class="inst-alert-actions">
            <button class="inst-alert-btn-primary" @click="goToPay" type="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="15" height="15">
                <rect x="1" y="4" width="22" height="16" rx="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
              </svg>
              Payer maintenant
            </button>
            <button class="inst-alert-btn-ghost" @click="dismiss" type="button">
              Me le rappeler plus tard
            </button>
          </div>

          <!-- Compteur rappel -->
          <p class="inst-alert-remind">
            Ce rappel réapparaîtra automatiquement dans 20 minutes.
          </p>

          <!-- Bouton fermeture -->
          <button class="inst-alert-close" @click="dismiss" type="button" aria-label="Fermer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { clientService, type UpcomingInstallment } from '@/services/client.service';

// ── Props & emits ─────────────────────────────────────────────────────────────
const emit = defineEmits<{ dismiss: [] }>();

// ── State ─────────────────────────────────────────────────────────────────────
const visible      = ref(false);
const installments = ref<UpcomingInstallment[]>([]);
const router       = useRouter();

// ── Intervalle 20 min ─────────────────────────────────────────────────────────
let intervalId: ReturnType<typeof setInterval> | null = null;

const TWENTY_MIN = 20 * 60 * 1000;
const SESSION_KEY = 'inst_alert_dismissed_at';

async function loadAndShow(): Promise<void> {
  try {
    const res = await clientService.getUpcomingInstallments();
    installments.value = res.data ?? [];
    if (installments.value.length === 0) return;

    // Ne pas re-afficher si dismissé il y a moins de 20 min
    const dismissedAt = sessionStorage.getItem(SESSION_KEY);
    if (dismissedAt) {
      const elapsed = Date.now() - Number(dismissedAt);
      if (elapsed < TWENTY_MIN) return;
    }

    visible.value = true;
  } catch {
    // Non bloquant
  }
}

function dismiss(): void {
  visible.value = false;
  sessionStorage.setItem(SESSION_KEY, String(Date.now()));
  emit('dismiss');
}

function goToPay(): void {
  dismiss();
  router.push({ name: 'Contracts' });
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmtCFA = (n: number) =>
  new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
  loadAndShow();
  // Réafficher toutes les 20 min
  intervalId = setInterval(() => {
    loadAndShow();
  }, TWENTY_MIN);
});

onUnmounted(() => {
  if (intervalId !== null) clearInterval(intervalId);
});
</script>

<style scoped>
/* Overlay */
.inst-alert-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

/* Carte principale */
.inst-alert-card {
  position: relative;
  background: white;
  border-radius: 20px;
  padding: 32px 28px 24px;
  max-width: 480px;
  width: 100%;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.22);
  border-top: 5px solid #D97706;
}

/* Icône alerte */
.inst-alert-icon {
  width: 56px;
  height: 56px;
  background: #FEF3C7;
  color: #D97706;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

/* Titres */
.inst-alert-title {
  font-size: 18px;
  font-weight: 800;
  color: #1a1a2e;
  text-align: center;
  margin: 0 0 8px;
}
.inst-alert-subtitle {
  font-size: 14px;
  color: #6b7280;
  text-align: center;
  margin: 0 0 20px;
}

/* Liste mensualités */
.inst-alert-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.inst-alert-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  padding: 12px 16px;
  transition: border-color 0.15s;
}
.inst-alert-item--urgent {
  background: #FFF7ED;
  border-color: #FED7AA;
}

.inst-alert-item-left { display: flex; flex-direction: column; gap: 2px; }
.inst-alert-product   { font-size: 13px; font-weight: 700; color: #1a1a2e; }
.inst-alert-ref       { font-size: 11px; color: #9CA3AF; font-family: monospace; }
.inst-alert-label     { font-size: 12px; color: #6B7280; }

.inst-alert-item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex-shrink: 0;
}
.inst-alert-amount {
  font-size: 15px;
  font-weight: 800;
  color: #004B9C;
}
.inst-alert-due {
  font-size: 11px;
  font-weight: 600;
  color: #D97706;
  background: #FEF3C7;
  padding: 2px 8px;
  border-radius: 20px;
}
.inst-alert-due--today {
  background: #FEE2E2;
  color: #DC2626;
}

/* Avertissement suspension */
.inst-alert-warning {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: #FFF7ED;
  border: 1px solid #FED7AA;
  border-left: 4px solid #F97316;
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 13px;
  color: #92400E;
  line-height: 1.5;
  margin-bottom: 20px;
}
.inst-alert-warning svg {
  color: #F97316;
  flex-shrink: 0;
  margin-top: 1px;
}
.inst-alert-warning strong { color: #7C2D12; }

/* Boutons d'action */
.inst-alert-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}

.inst-alert-btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px;
  background: #004B9C;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}
.inst-alert-btn-primary:hover {
  opacity: 0.88;
  transform: translateY(-1px);
}

.inst-alert-btn-ghost {
  width: 100%;
  padding: 11px;
  background: transparent;
  color: #6B7280;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.inst-alert-btn-ghost:hover {
  background: #F9FAFB;
  color: #374151;
}

/* Note rappel */
.inst-alert-remind {
  text-align: center;
  font-size: 11px;
  color: #9CA3AF;
  margin: 0;
}

/* Bouton fermeture */
.inst-alert-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 30px;
  height: 30px;
  background: #F3F4F6;
  border: none;
  border-radius: 8px;
  color: #6B7280;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.inst-alert-close:hover {
  background: #E5E7EB;
  color: #374151;
}

/* Transition d'entrée / sortie */
.alert-pop-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.alert-pop-leave-active {
  transition: all 0.2s ease;
}
.alert-pop-enter-from,
.alert-pop-leave-to {
  opacity: 0;
}
.alert-pop-enter-from .inst-alert-card {
  transform: scale(0.88) translateY(20px);
}
.alert-pop-leave-to .inst-alert-card {
  transform: scale(0.94) translateY(8px);
}

@media (max-width: 520px) {
  .inst-alert-card {
    padding: 24px 18px 20px;
    border-radius: 16px;
  }
  .inst-alert-title { font-size: 16px; }
  .inst-alert-amount { font-size: 13px; }
}
</style>
