<template>
  <div class="ph-wrapper" :class="{ 'ph-wrapper--hidden': uiStore.hidePublicHeader, 'ph-wrapper--affiliate': isAffiliate }">

  <!-- ── Barre parcours guidé (mode affiliation) ───────────────────────────── -->
  <div v-if="isAffiliate" class="affiliate-bar">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    Parcours de souscription sécurisé · Suivez les étapes pour finaliser votre contrat
  </div>

  <!-- ── Barre d'info supérieure ────────────────────────────────────────────── -->
  <div class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <a href="tel:+22527225519555" class="topbar-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.4 2 2 0 0 1 3.6 2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          +225 27 22 55 19 55
        </a>
        <span class="topbar-sep" aria-hidden="true">|</span>
        <a href="mailto:info@simassurances.com" class="topbar-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          info@simassurances.com
        </a>
        <span class="topbar-sep" aria-hidden="true">|</span>
        <span class="topbar-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Lun–Ven de 8h à 17h
        </span>
      </div>
      <div class="topbar-right">
        <span class="topbar-badge">Agréé CIMA</span>
        <div class="topbar-socials">
          <a href="#" class="social-link" aria-label="Facebook">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
          </a>
          <a href="#" class="social-link" aria-label="LinkedIn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
          </a>
          <a href="#" class="social-link" aria-label="WhatsApp">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
          </a>
        </div>
      </div>
    </div>
  </div>

  <!-- ── Navigation principale ──────────────────────────────────────────────── -->
  <header class="public-header" :class="{ 'public-header--scrolled': isScrolled }">
    <div class="header-inner">
      <!-- Logo -->
      <RouterLink to="/" class="header-logo" aria-label="SIM ASSURANCES – Retour à l'accueil">
        <img src="@/assets/logo_sim.webp" alt="SIM ASSURANCES" class="logo-image" />
      </RouterLink>

      <!-- Navigation desktop -->
      <nav class="header-nav" aria-label="Navigation principale">
        <RouterLink to="/" exact-active-class="nav-link--active" class="nav-link">Accueil</RouterLink>
        <a href="/#produits" class="nav-link">Nos produits</a>
        <a href="/#services" class="nav-link">Nos expertises</a>
        <a href="/#about" class="nav-link">À propos</a>
        <a href="/#contact" class="nav-link">Contact</a>
      </nav>

      <!-- Actions -->
      <div class="header-actions">
        <RouterLink to="/auth/login" class="btn-login">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Espace client
        </RouterLink>
        <a href="/#produits" class="btn-quote" :class="{ 'btn-quote--shaking': isScrolling }">
          Obtenir un devis
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </a>

        <!-- Burger mobile -->
        <button class="burger" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" aria-label="Menu" type="button">
          <span :class="{ 'burger-open': menuOpen }"></span>
          <span :class="{ 'burger-open': menuOpen }"></span>
          <span :class="{ 'burger-open': menuOpen }"></span>
        </button>
      </div>
    </div>

    <!-- Mobile menu -->
    <Transition name="mobile-menu">
      <div v-if="menuOpen" class="mobile-menu" role="dialog" aria-label="Menu mobile">
        <nav class="mobile-nav">
          <RouterLink to="/" class="mobile-link" @click="menuOpen = false">Accueil</RouterLink>
          <a href="/#produits" class="mobile-link" @click="menuOpen = false">Produits</a>
          <a href="/#services" class="mobile-link" @click="menuOpen = false">Nos expertises</a>
          <a href="/#about" class="mobile-link" @click="menuOpen = false">À propos</a>
          <a href="/#contact" class="mobile-link" @click="menuOpen = false">Contact</a>
          <div class="mobile-divider"></div>
          <RouterLink to="/auth/login" class="mobile-link" @click="menuOpen = false">Espace client</RouterLink>
          <a href="/#produits" class="mobile-link mobile-link--cta" @click="menuOpen = false">Obtenir un devis</a>
        </nav>
      </div>
    </Transition>
  </header>

  </div><!-- /ph-wrapper -->
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import { useUiStore } from '@/stores/ui.store';

const uiStore = useUiStore();
const route   = useRoute();

const isScrolled  = ref(false);
const isScrolling = ref(false);
const menuOpen    = ref(false);

// ── Mode affiliation ──────────────────────────────────────────────────────────
// Actif quand le client est arrivé via un lien ?ref=CODE d'un distributeur.
// On vérifie l'URL courante en priorité, sessionStorage en fallback.
const isAffiliate = ref(false);

function checkAffiliate() {
  isAffiliate.value = !!(route.query.ref) || !!sessionStorage.getItem('distributeurRef');
  // Si le menu mobile était ouvert et qu'on passe en mode affiliate, on le ferme
  if (isAffiliate.value) menuOpen.value = false;
}

// ── Scroll ────────────────────────────────────────────────────────────────────
let scrollTimer: ReturnType<typeof setTimeout> | null = null;

const handleScroll = () => {
  isScrolled.value = window.scrollY > 60;
  isScrolling.value = true;
  if (scrollTimer) clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => { isScrolling.value = false; }, 150);
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
  checkAffiliate();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
  if (scrollTimer) clearTimeout(scrollTimer);
});

// Réévaluer à chaque changement de route (navigation entre les étapes)
watch(() => route.fullPath, checkAffiliate);
</script>

<style scoped>
/* ── Topbar ─────────────────────────────────────────────────────────────────── */
.topbar {
  background: #000000;
  padding: 0 var(--space-6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.topbar-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.topbar-left, .topbar-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.topbar-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 12px;
  text-decoration: none;
  transition: color 150ms;
}

.topbar-link:hover { color: #51AEE2; }

.topbar-sep { color: rgba(255, 255, 255, 0.2); font-size: 11px; }

.topbar-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #51AEE2;
  background: rgba(81, 174, 226, 0.15);
  border: 1px solid rgba(81, 174, 226, 0.35);
  padding: 2px 8px;
  border-radius: 99px;
}

.topbar-socials { display: flex; align-items: center; gap: var(--space-2); }

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.6);
  text-decoration: none;
  transition: all 150ms;
}

.social-link:hover { background: #004B9C; color: white; }

/* ── Wrapper sticky (gère la disparition au scroll produit) ──────────────────── */
.ph-wrapper {
  position: sticky;
  top: 0;
  z-index: 200;
  transition: transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
}
.ph-wrapper--hidden {
  transform: translateY(-100%);
  opacity: 0;
  pointer-events: none;
}

/* ── Main header ─────────────────────────────────────────────────────────────── */
.public-header {
  background: var(--color-primary);
  padding: 0 var(--space-6);
  transition: background 250ms ease, box-shadow 250ms ease;
}

.public-header--scrolled {
  background: rgba(0, 75, 156, 0.97);
  backdrop-filter: blur(16px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.25);
}

.header-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
}

/* Logo */
.header-logo { display: flex; align-items: center; text-decoration: none; flex-shrink: 0; }
.logo-image { height: 150px; width: auto; filter: brightness(0) invert(1); }

/* Nav */
.header-nav {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  flex: 1;
  justify-content: center;
}

.nav-link {
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  transition: all 150ms;
  white-space: nowrap;
  position: relative;
}

.nav-link:hover, .nav-link--active { color: white; }

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: var(--space-3);
  right: var(--space-3);
  height: 2px;
  background: #51AEE2;
  border-radius: 2px;
  transform: scaleX(0);
  transition: transform 200ms ease;
}

.nav-link:hover::after, .nav-link--active::after { transform: scaleX(1); }

/* Actions */
.header-actions { display: flex; align-items: center; gap: var(--space-3); flex-shrink: 0; }

.btn-login {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  transition: all 150ms;
  white-space: nowrap;
}

.btn-login:hover { color: white; background: rgba(255, 255, 255, 0.1); }

.btn-quote {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #51AEE2;
  color: white;
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  padding: 10px var(--space-5);
  border-radius: var(--radius-lg);
  transition: all 150ms;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.btn-quote:hover { background: #3d9fd4; transform: translateY(-1px); box-shadow: 0 6px 16px rgba(81, 174, 226, 0.4); }

@keyframes headerShake {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  20%       { transform: translateX(-5px) rotate(-2deg); }
  40%       { transform: translateX(5px) rotate(2deg); }
  60%       { transform: translateX(-4px) rotate(-1.5deg); }
  80%       { transform: translateX(4px) rotate(1.5deg); }
}
.btn-quote--shaking {
  animation: headerShake 0.4s ease-in-out infinite;
}

/* Burger */
.burger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--space-2);
  border-radius: var(--radius-md);
}

.burger span {
  display: block;
  width: 22px;
  height: 2px;
  background: white;
  border-radius: 2px;
  transition: all 250ms;
  transform-origin: center;
}

.burger span.burger-open:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.burger span.burger-open:nth-child(2) { opacity: 0; transform: scaleX(0); }
.burger span.burger-open:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* Mobile menu */
.mobile-menu {
  background: #0a1e3d;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: var(--space-4) var(--space-6);
}

.mobile-nav { display: flex; flex-direction: column; gap: var(--space-1); }

.mobile-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  transition: all 150ms;
}

.mobile-link:hover { background: rgba(255, 255, 255, 0.08); color: white; }

.mobile-link--cta {
  background: #51AEE2;
  color: white;
  text-align: center;
  font-weight: var(--font-bold);
  margin-top: var(--space-2);
}

.mobile-link--cta:hover { background: #3d9fd4; }

.mobile-divider { height: 1px; background: rgba(255, 255, 255, 0.1); margin: var(--space-2) 0; }

/* Transitions */
.mobile-menu-enter-active, .mobile-menu-leave-active { transition: all 250ms ease; }
.mobile-menu-enter-from, .mobile-menu-leave-to { opacity: 0; transform: translateY(-8px); }

/* Responsive */
@media (max-width: 1024px) {
  .header-nav { display: none; }
  .btn-login { display: none; }
  .burger { display: flex; }
}

@media (max-width: 640px) {
  /* Topbar réduit en mobile */
  .topbar-inner { height: 32px; }
  .topbar-link  { font-size: 9.5px; gap: 4px; }
  .topbar-link svg { width: 11px; height: 11px; }
  .topbar-sep   { font-size: 9px; }

  /* Masquer l'email et les horaires, garder uniquement le téléphone */
  .topbar-left .topbar-link:nth-child(3),
  .topbar-left .topbar-link:nth-child(5),
  .topbar-left .topbar-sep:nth-child(2),
  .topbar-left .topbar-sep:nth-child(4) { display: none; }

  /* Masquer badge CIMA et réseaux sociaux */
  .topbar-right { display: none; }
}

/* ── Mode affiliation ─────────────────────────────────────────────────────────
   Quand le client arrive via un lien ?ref=CODE, toute la navigation est
   désactivée pour le garder dans le tunnel de souscription.
────────────────────────────────────────────────────────────────────────────── */
.affiliate-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #051e3e;
  color: rgba(255,255,255,0.75);
  font-size: 12px;
  font-weight: 500;
  padding: 7px var(--space-6);
  letter-spacing: 0.01em;
}

/* Logo non cliquable */
.ph-wrapper--affiliate .header-logo {
  pointer-events: none;
  cursor: default;
}

/* Navigation desktop masquée */
.ph-wrapper--affiliate .header-nav {
  visibility: hidden;
  pointer-events: none;
}

/* Boutons d'action masqués */
.ph-wrapper--affiliate .btn-login,
.ph-wrapper--affiliate .btn-quote {
  display: none;
}

/* Burger masqué (empêche l'ouverture du menu mobile) */
.ph-wrapper--affiliate .burger {
  display: none;
}

/* Topbar — liens de contact gardés actifs (téléphone, email) mais
   les réseaux sociaux sont masqués car non pertinents dans ce contexte */
.ph-wrapper--affiliate .topbar-socials {
  display: none;
}
</style>
