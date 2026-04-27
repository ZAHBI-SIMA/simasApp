<template>
  <footer class="public-footer">
    <div class="footer-inner">
      <div class="footer-content">
        <p class="footer-legal">Agréé CIMA · N° agrément CIMA — SIM Assurances Côte d'Ivoire SA</p>
        <p class="footer-address">Cocody Riviera Faya Cité ATC2 Lot 195, Abidjan · +225 27 22 55 19 55</p>
        <p class="footer-copy">© {{ new Date().getFullYear() }} SIM Assurances CI</p>
      </div>
      <nav class="footer-admin">
        <RouterLink to="/auth/admin/login" class="admin-link">Espace Admin</RouterLink>
        <RouterLink to="/auth/partenaire/login" class="admin-link">Espace Partenaire</RouterLink>
      </nav>
    </div>
  </footer>
</template>
<style scoped>
.public-footer { background: var(--gray-900); padding: var(--space-8) var(--space-6); }
.footer-inner { max-width: var(--content-max-width); margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: var(--space-8); }
.footer-content { text-align: center; display: flex; flex-direction: column; gap: var(--space-2); flex: 1; }
.footer-legal, .footer-address { color: var(--gray-400); font-size: var(--text-sm); }
.footer-copy { color: var(--gray-500); font-size: var(--text-xs); }
.footer-admin { display: flex; flex-direction: column; align-items: flex-end; gap: var(--space-1); }
.admin-link { color: var(--gray-400); font-size: var(--text-sm); text-decoration: none; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); transition: all 0.3s ease; white-space: nowrap; }
.admin-link:hover { color: var(--color-primary); background: rgba(0, 53, 128, 0.1); }
</style>
