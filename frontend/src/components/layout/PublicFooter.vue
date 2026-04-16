<template>
  <footer class="public-footer">
    <div class="footer-inner">
      <p class="footer-legal">Agréé CIMA · N° agrément CIMA — SIM Assurances Côte d'Ivoire SA</p>
      <p class="footer-address">Cocody Riviera Faya Cité ATC2 Lot 195, Abidjan · +225 27 22 55 19 55</p>
      <p class="footer-copy">© {{ new Date().getFullYear() }} SIM Assurances CI</p>
    </div>
  </footer>
</template>
<style scoped>
.public-footer { background: var(--gray-900); padding: var(--space-8) var(--space-6); }
.footer-inner { max-width: var(--content-max-width); margin: 0 auto; text-align: center; display: flex; flex-direction: column; gap: var(--space-2); }
.footer-legal, .footer-address, .footer-copy { color: var(--gray-400); font-size: var(--text-sm); }
.footer-copy { color: var(--gray-500); font-size: var(--text-xs); }
</style>
