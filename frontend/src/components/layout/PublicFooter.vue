<template>
  <footer class="public-footer">

    <!-- ── Corps du footer ─────────────────────────────────────────────────── -->
    <div class="footer-body">
      <div class="footer-inner">

        <!-- Colonne 1 : Marque -->
        <div class="footer-brand">
          <RouterLink to="/" class="footer-logo-link" aria-label="Retour à l'accueil">
            <img src="@/assets/logo_sim.webp" alt="SIM ASSURANCES" class="footer-logo" />
          </RouterLink>
          <p class="footer-tagline">
            Votre sécurité, notre engagement. Des solutions d'assurance adaptées
            à chaque étape de votre vie en Côte d'Ivoire.
          </p>
          <div class="footer-socials">
            <a href="#" class="footer-social" aria-label="Facebook" title="Facebook">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" class="footer-social" aria-label="LinkedIn" title="LinkedIn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <a href="#" class="footer-social" aria-label="WhatsApp" title="WhatsApp">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
            </a>
            <a href="#" class="footer-social" aria-label="YouTube" title="YouTube">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
            </a>
          </div>
        </div>

        <!-- Colonne 2 : Navigation rapide -->
        <div class="footer-col">
          <h4 class="footer-col-title">Navigation</h4>
          <ul class="footer-links">
            <li><RouterLink to="/" class="footer-link">Accueil</RouterLink></li>
            <li><a href="/#produits" class="footer-link">Nos produits</a></li>
            <li><a href="/#services" class="footer-link">Nos services</a></li>
            <li><a href="/#about" class="footer-link">À propos de nous</a></li>
            <li><RouterLink to="/auth/login" class="footer-link">Espace client</RouterLink></li>
          </ul>
        </div>

        <!-- Colonne 3 : Nos assurances -->
        <div class="footer-col">
          <h4 class="footer-col-title">Nos assurances</h4>
          <ul class="footer-links">
            <li><a href="/#produits" class="footer-link">Assurance santé RelaxSanté</a></li>
            <li><a href="/#produits" class="footer-link">Accident de vie individuel</a></li>
            <li><a href="/#produits" class="footer-link">Assurance décès</a></li>
            <li><a href="/#produits" class="footer-link">Multirisque habitation</a></li>
            <li><a href="/#produits" class="footer-link">Assurance voyage</a></li>
            <li><a href="/#produits" class="footer-link">Assurance entreprise</a></li>
          </ul>
        </div>

        <!-- Colonne 4 : Contact -->
        <div class="footer-col">
          <h4 class="footer-col-title">Contact &amp; Horaires</h4>
          <ul class="footer-contact-list">
            <li class="footer-contact-item">
              <div class="footer-contact-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <span>Cocody Riviera Faya Cité ATC2<br />Lot 195, Abidjan, Côte d'Ivoire</span>
            </li>
            <li class="footer-contact-item">
              <div class="footer-contact-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.4 2 2 0 0 1 3.6 2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <a href="tel:+22527225519555" class="footer-contact-link">+225 27 22 55 19 55</a>
            </li>
            <li class="footer-contact-item">
              <div class="footer-contact-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <a href="mailto:contact@sim-assurances.ci" class="footer-contact-link">contact@sim-assurances.ci</a>
            </li>
            <li class="footer-contact-item">
              <div class="footer-contact-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <span>Lun–Ven : 08h00 – 18h00<br />Sam : 09h00 – 13h00</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- ── Barre de bas de page ────────────────────────────────────────────── -->
    <div class="footer-bottom">
      <div class="footer-bottom-inner">
        <div class="footer-bottom-left">
          <p class="footer-copy">
            © {{ currentYear }} SIM ASSURANCES Côte d'Ivoire SA · Tous droits réservés
          </p>
          <p class="footer-legal">
            Agréé CIMA · N° agrément CIMA · Membre FANAF
          </p>
        </div>
        <div class="footer-bottom-right">
          <RouterLink to="/auth/admin/login" class="footer-admin-link">Admin</RouterLink>
          <RouterLink to="/auth/gestionnaire/login" class="footer-admin-link">Gestionnaire</RouterLink>
          <RouterLink to="/auth/partenaire/login" class="footer-admin-link">Espace Partenaire</RouterLink>
        </div>
      </div>
    </div>

  </footer>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>

<style scoped>
.public-footer {
  background: #0a1628;
  font-family: var(--font-sans);
}

/* ── Footer body ─────────────────────────────────────────────────────────── */
.footer-body {
  padding: 80px var(--space-6) 60px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1.5fr;
  gap: 60px;
}

/* ── Colonne marque ─────────────────────────────────────────────────────── */
.footer-brand {}

.footer-logo-link { display: inline-block; margin-bottom: var(--space-5); }

.footer-logo {
  height: 44px;
  width: auto;
  filter: brightness(0) invert(1);
  opacity: 0.9;
}

.footer-tagline {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.8;
  margin-bottom: var(--space-6);
  max-width: 280px;
}

.footer-socials {
  display: flex;
  gap: var(--space-2);
}

.footer-social {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 200ms ease;
}

.footer-social:hover {
  background: #004B9C;
  border-color: #004B9C;
  color: white;
  transform: translateY(-2px);
}

/* ── Colonnes de liens ──────────────────────────────────────────────────── */
.footer-col {}

.footer-col-title {
  color: white;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: var(--space-6);
  position: relative;
  padding-bottom: var(--space-3);
}

.footer-col-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 28px;
  height: 2px;
  background: #51AEE2;
  border-radius: 2px;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.footer-link {
  color: rgba(255, 255, 255, 0.5);
  text-decoration: none;
  font-size: 13px;
  transition: all 150ms;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.footer-link::before {
  content: '›';
  font-size: 16px;
  color: #51AEE2;
  opacity: 0;
  transition: opacity 150ms;
  margin-right: -2px;
}

.footer-link:hover { color: white; padding-left: 6px; }
.footer-link:hover::before { opacity: 1; }

/* ── Colonne contact ─────────────────────────────────────────────────────── */
.footer-contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.footer-contact-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.footer-contact-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(0, 75, 156, 0.4);
  color: #51AEE2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

.footer-contact-item span {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.6;
}

.footer-contact-link {
  color: rgba(255, 255, 255, 0.5);
  text-decoration: none;
  font-size: 13px;
  transition: color 150ms;
}

.footer-contact-link:hover { color: white; }

/* ── Footer bottom ──────────────────────────────────────────────────────── */
.footer-bottom {
  padding: var(--space-5) var(--space-6);
  background: rgba(0, 0, 0, 0.2);
}

.footer-bottom-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  flex-wrap: wrap;
}

.footer-bottom-left { display: flex; flex-direction: column; gap: 4px; }

.footer-copy {
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  margin: 0;
}

.footer-legal {
  color: rgba(255, 255, 255, 0.25);
  font-size: 11px;
  margin: 0;
}

.footer-bottom-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.footer-admin-link {
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
  text-decoration: none;
  padding: 4px 10px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 150ms;
  white-space: nowrap;
}

.footer-admin-link:hover {
  color: rgba(255, 255, 255, 0.7);
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
}

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 40px; }
  .footer-brand { grid-column: 1 / -1; }
}

@media (max-width: 640px) {
  .footer-body { padding: 60px var(--space-4) 48px; }
  .footer-inner { grid-template-columns: 1fr; gap: var(--space-10); }
  .footer-brand { grid-column: auto; }
  .footer-tagline { max-width: 100%; }
  .footer-bottom-inner { flex-direction: column; align-items: flex-start; gap: var(--space-4); }
  .footer-bottom-right { flex-wrap: wrap; gap: var(--space-2); }
}
</style>
