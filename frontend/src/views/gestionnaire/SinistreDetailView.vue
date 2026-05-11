<template>
  <div class="detail-view">
    <div v-if="loading" class="page-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

    <template v-else-if="claim">
      <!-- Retour + badge statut -->
      <div class="detail-top">
        <RouterLink to="/gestionnaire/sinistres" class="btn-back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="15 18 9 12 15 6"/></svg>
          Retour aux sinistres
        </RouterLink>
        <span class="status-badge" :class="statusCls(claim.status)">{{ statusLabel(claim.status) }}</span>
      </div>

      <div class="detail-grid">
        <!-- Colonne gauche -->
        <div class="detail-sections">

          <!-- Infos sinistre -->
          <div class="info-card">
            <h3 class="card-title">📋 Informations sinistre</h3>
            <div class="info-row"><span class="info-label">N° sinistre</span><span class="info-value info-value--mono">{{ claim.claimNumber }}</span></div>
            <div class="info-row"><span class="info-label">N° contrat</span><span class="info-value info-value--mono">{{ claim.contractNumber }}</span></div>
            <div class="info-row"><span class="info-label">Nature</span><span class="info-value">{{ claim.nature }}</span></div>
            <div class="info-row"><span class="info-label">Date incident</span><span class="info-value">{{ formatDate(claim.incidentDate) }}</span></div>
            <div class="info-row"><span class="info-label">Déclaré le</span><span class="info-value">{{ formatDate(claim.createdAt) }}</span></div>
            <div class="info-row" v-if="claim.assignedTo"><span class="info-label">Assigné à</span><span class="info-value">{{ claim.assignedTo }}</span></div>
          </div>

          <!-- Client -->
          <div class="info-card">
            <h3 class="card-title">👤 Assuré</h3>
            <div class="info-row"><span class="info-label">Nom</span><span class="info-value">{{ claim.client?.fullName ?? '—' }}</span></div>
            <div class="info-row"><span class="info-label">Téléphone</span><span class="info-value">{{ claim.client?.phone ?? '—' }}</span></div>
            <div class="info-row" v-if="claim.client?.email"><span class="info-label">Email</span><span class="info-value">{{ claim.client.email }}</span></div>
          </div>

          <!-- Description -->
          <div class="info-card">
            <h3 class="card-title">📝 Description</h3>
            <p class="description-text">{{ claim.description }}</p>
          </div>

          <!-- Documents joints -->
          <div class="info-card" v-if="docUrls.length > 0">
            <h3 class="card-title">📎 Documents joints</h3>
            <div class="docs-row">
              <a
                v-for="(url, idx) in docUrls" :key="idx"
                :href="backendBase + url" target="_blank" download
                class="doc-btn"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Document {{ idx + 1 }}
              </a>
            </div>
          </div>

          <!-- Fil de notes -->
          <div class="info-card">
            <h3 class="card-title">💬 Notes internes</h3>

            <div v-if="claim.notes.length === 0" class="notes-empty">Aucune note pour ce sinistre.</div>
            <div v-else class="notes-list">
              <div v-for="note in claim.notes" :key="note.id" class="note-item">
                <div class="note-header">
                  <span class="note-author">{{ note.authorRole === 'gestionnaire' ? '🏥 Gestionnaire' : note.authorRole }}</span>
                  <span class="note-date">{{ formatDate(note.createdAt) }}</span>
                  <span v-if="note.isInternal" class="note-internal">interne</span>
                </div>
                <p class="note-content">{{ note.content }}</p>
              </div>
            </div>

            <!-- Ajouter une note -->
            <form @submit.prevent="submitNote" class="note-form">
              <textarea
                v-model="newNote"
                class="form-input note-textarea"
                rows="3"
                placeholder="Ajouter une note interne…"
              ></textarea>
              <p v-if="noteError" class="form-error">{{ noteError }}</p>
              <button type="submit" class="btn-note" :disabled="busyNote">
                {{ busyNote ? 'Envoi…' : 'Ajouter la note' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Colonne droite : actions -->
        <div class="action-panel">
          <div class="action-card">
            <h3 class="card-title">🔄 Changer le statut</h3>
            <p class="action-desc">Faites progresser ce sinistre dans le circuit de traitement.</p>

            <div class="status-actions">
              <button
                v-for="s in availableTransitions"
                :key="s.value"
                class="btn-status"
                :class="s.cls"
                @click="changeStatus(s.value)"
                :disabled="busy"
              >
                {{ s.label }}
              </button>
            </div>

            <p v-if="actionError" class="form-error" style="margin-top:var(--space-3)">{{ actionError }}</p>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="page-error">
      <p>Sinistre introuvable.</p>
      <RouterLink to="/gestionnaire/sinistres" class="btn-back">Retour</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { gestionnaireService, type Claim, type ClaimStatus } from '@/services/gestionnaire.service';

const route  = useRoute();
const claim  = ref<Claim | null>(null);
const loading = ref(false);
const busy    = ref(false);
const busyNote = ref(false);
const newNote = ref('');
const noteError = ref('');
const actionError = ref('');

const backendBase = (() => {
  const u = (import.meta.env.VITE_API_URL as string) || '';
  return u.replace(/\/api\/?$/, '');
})();

const docUrls = computed(() => {
  if (!claim.value?.documents) return [];
  const d = claim.value.documents;
  const urls: string[] = [];
  const collect = (obj: any) => {
    if (!obj || typeof obj !== 'object') return;
    for (const v of Object.values(obj)) {
      if (typeof v === 'string' && v.startsWith('/uploads/')) urls.push(v);
      else collect(v);
    }
  };
  collect(d);
  return urls;
});

const statusLabel = (s: ClaimStatus) => ({
  DECLARED: 'Déclaré', UNDER_REVIEW: 'En révision', MISSING_DOCUMENTS: 'Docs manquants',
  VALIDATED: 'Validé', REJECTED: 'Rejeté', COMPENSATED: 'Compensé',
}[s] ?? s);

const statusCls = (s: ClaimStatus) => ({
  DECLARED: 'sb--warning', UNDER_REVIEW: 'sb--blue', MISSING_DOCUMENTS: 'sb--orange',
  VALIDATED: 'sb--success', REJECTED: 'sb--danger', COMPENSATED: 'sb--purple',
}[s] ?? '');

const ALL_STATUSES: { value: ClaimStatus; label: string; cls: string }[] = [
  { value: 'UNDER_REVIEW',       label: '🔍 Mettre en révision',    cls: 'btn-blue'    },
  { value: 'MISSING_DOCUMENTS',  label: '📂 Docs manquants',        cls: 'btn-orange'  },
  { value: 'VALIDATED',          label: '✅ Valider',               cls: 'btn-success' },
  { value: 'REJECTED',           label: '❌ Rejeter',               cls: 'btn-danger'  },
  { value: 'COMPENSATED',        label: '💰 Marquer compensé',      cls: 'btn-purple'  },
];

const availableTransitions = computed(() =>
  claim.value ? ALL_STATUSES.filter((s) => s.value !== claim.value!.status) : []
);

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

const reload = async () => {
  const res: any = await gestionnaireService.getClaim(route.params.id as string);
  claim.value = res.data;
};

const changeStatus = async (status: ClaimStatus) => {
  busy.value = true; actionError.value = '';
  try {
    const res: any = await gestionnaireService.updateClaimStatus(route.params.id as string, status);
    claim.value = res.data;
  } catch (err: any) {
    actionError.value = err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

const submitNote = async () => {
  if (!newNote.value.trim()) { noteError.value = 'La note ne peut pas être vide.'; return; }
  busyNote.value = true; noteError.value = '';
  try {
    await gestionnaireService.addClaimNote(route.params.id as string, newNote.value.trim());
    newNote.value = '';
    await reload();
  } catch (err: any) {
    noteError.value = err?.message ?? 'Erreur';
  } finally {
    busyNote.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  try { await reload(); }
  catch { claim.value = null; }
  finally { loading.value = false; }
});
</script>

<style scoped>
.detail-view { display: flex; flex-direction: column; gap: var(--space-6); }
.detail-top  { display: flex; align-items: center; gap: var(--space-4); }
.btn-back {
  display: inline-flex; align-items: center; gap: var(--space-2);
  color: var(--color-text-muted); font-size: var(--text-sm); font-weight: var(--font-medium);
  text-decoration: none; transition: color var(--transition-fast);
}
.btn-back:hover { color: var(--color-primary); }

.status-badge { display: inline-flex; align-items: center; padding: 4px 14px; border-radius: 999px; font-size: var(--text-xs); font-weight: var(--font-semibold); }
.sb--warning { background: rgba(245,158,11,0.1);  color: #D97706; border: 1px solid rgba(245,158,11,0.3); }
.sb--blue    { background: rgba(59,130,246,0.1);  color: #1D4ED8; border: 1px solid rgba(59,130,246,0.3); }
.sb--orange  { background: rgba(249,115,22,0.1);  color: #C2410C; border: 1px solid rgba(249,115,22,0.3); }
.sb--success { background: rgba(16,185,129,0.1);  color: #059669; border: 1px solid rgba(16,185,129,0.3); }
.sb--danger  { background: rgba(239,68,68,0.1);   color: #B91C1C; border: 1px solid rgba(239,68,68,0.3); }
.sb--purple  { background: rgba(139,92,246,0.1);  color: #6D28D9; border: 1px solid rgba(139,92,246,0.3); }

.detail-grid { display: grid; grid-template-columns: 1fr 360px; gap: var(--space-6); align-items: start; }
@media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }
.detail-sections { display: flex; flex-direction: column; gap: var(--space-4); }

.info-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-5); box-shadow: var(--shadow-sm);
}
.card-title { font-size: var(--text-base); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 var(--space-4) 0; padding-bottom: var(--space-3); border-bottom: 1px solid var(--color-border); }
.info-row { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-4); padding: var(--space-2) 0; border-bottom: 1px solid rgba(0,0,0,0.04); }
.info-row:last-of-type { border-bottom: none; }
.info-label { font-size: var(--text-sm); color: var(--color-text-muted); flex-shrink: 0; }
.info-value { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); text-align: right; }
.info-value--mono { font-family: monospace; color: #004B9C; font-weight: var(--font-bold); }

.description-text { font-size: var(--text-sm); color: var(--color-text); line-height: 1.6; margin: 0; white-space: pre-wrap; }

.docs-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.doc-btn {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-bg); border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-primary); text-decoration: none;
  transition: background var(--transition-fast), border-color var(--transition-fast);
}
.doc-btn:hover { background: rgba(0,75,156,0.06); border-color: var(--color-primary); }

/* Notes */
.notes-empty { font-size: var(--text-sm); color: var(--color-text-muted); padding: var(--space-3); text-align: center; }
.notes-list { display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-5); }
.note-item { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: var(--space-4); }
.note-header { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2); flex-wrap: wrap; }
.note-author { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-primary); }
.note-date   { font-size: var(--text-xs); color: var(--color-text-muted); margin-left: auto; }
.note-internal { font-size: 10px; background: rgba(139,92,246,0.1); color: #6D28D9; padding: 1px 7px; border-radius: 999px; font-weight: var(--font-semibold); }
.note-content { font-size: var(--text-sm); color: var(--color-text); line-height: 1.6; margin: 0; }

.note-form { border-top: 1px solid var(--color-border); padding-top: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); }
.note-textarea { resize: vertical; min-height: 80px; font-family: var(--font-sans); }

/* Action panel */
.action-panel { display: flex; flex-direction: column; gap: var(--space-4); }
.action-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: var(--space-5); box-shadow: var(--shadow-sm); position: sticky; top: 90px; }
.action-desc { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0 0 var(--space-4) 0; line-height: 1.5; }
.status-actions { display: flex; flex-direction: column; gap: var(--space-2); }
.btn-status {
  display: flex; align-items: center; justify-content: center; gap: var(--space-2);
  width: 100%; padding: var(--space-3) var(--space-4);
  border: none; border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer;
  transition: opacity .2s, transform .15s;
}
.btn-status:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-status:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-blue    { background: #3B82F6; color: white; }
.btn-orange  { background: #F97316; color: white; }
.btn-success { background: #16A34A; color: white; }
.btn-danger  { background: #DC2626; color: white; }
.btn-purple  { background: #7C3AED; color: white; }

/* Common */
.form-input {
  width: 100%; padding: var(--space-3) var(--space-4);
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-family: var(--font-sans);
  color: var(--color-text); background: var(--color-bg);
  transition: border-color var(--transition-fast);
  box-sizing: border-box;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(0,75,156,0.12); }
.form-error { color: #ef4444; font-size: var(--text-sm); background: rgba(239,68,68,0.08); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); border: 1px solid rgba(239,68,68,0.2); margin: 0; }
.btn-note {
  align-self: flex-end; padding: var(--space-2) var(--space-5);
  background: var(--color-primary); color: white; border: none;
  border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer; transition: opacity var(--transition-fast);
}
.btn-note:disabled { opacity: 0.6; cursor: not-allowed; }

.page-loading { display: flex; align-items: center; justify-content: center; gap: var(--space-3); min-height: 300px; color: var(--color-text-muted); font-size: var(--text-sm); }
.page-error   { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-4); min-height: 300px; color: var(--color-text-muted); font-size: var(--text-sm); }
@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--color-border); border-top-color: var(--color-primary); animation: spin 0.8s linear infinite; }
</style>
