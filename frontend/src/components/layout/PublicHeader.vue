<template>
  <header class="public-header">
    <div class="header-inner">
      <RouterLink to="/" class="header-logo">
        <img src="@/assets/logo_sim.webp" alt="SIM Assurances" class="logo-image" />
      </RouterLink>
      <nav class="header-nav">
        <RouterLink to="/" class="nav-link">Accueil</RouterLink>
        <RouterLink to="/#produits" class="nav-link">Produits</RouterLink>
        <RouterLink to="/auth/login" class="nav-link nav-link--cta">Se connecter</RouterLink>
      </nav>
    </div>
  </header>
</template>
<style scoped>
.public-header { background: var(--color-primary); padding: 0 var(--space-6); position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
.header-inner { max-width: var(--content-max-width); margin: 0 auto; height: var(--navbar-height); display: flex; align-items: center; justify-content: space-between; }
.header-logo { text-decoration: none; }
.logo-text { color: white; font-weight: var(--font-bold); font-size: var(--text-xl); }
.header-nav { display: flex; align-items: center; gap: var(--space-6); }
.nav-link { color: rgba(255,255,255,0.8); text-decoration: none; font-size: var(--text-sm); font-weight: var(--font-medium); transition: color var(--transition-fast); }
.nav-link:hover { color: white; }
.nav-link--cta { background: rgba(255,255,255,0.15); padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); color: white; }
.nav-link--cta:hover { background: rgba(255,255,255,0.25); }
.logo-image { height: 180px; width: auto; }
</style>
