<template>
  <div class="auth-layout">
    <div class="auth-card-wrapper">
      <!-- Logo -->
      <div class="auth-logo">
        <img src="@/assets/logo.svg" alt="SIM Assurances" class="logo-img" />
        <span class="logo-text">SIM Assurances</span>
      </div>

      <!-- Card -->
      <div class="auth-card">
        <Transition name="fade" mode="out-in">
          <RouterView />
        </Transition>
      </div>

      <!-- Footer légal -->
      <p class="auth-footer-text">
        © {{ new Date().getFullYear() }} SIM Assurances CI — Agréé CIMA
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--blue-900) 0%, var(--color-primary) 60%, var(--color-secondary) 100%);
  padding: var(--space-4);
}

.auth-card-wrapper {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
}

.auth-logo {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: white;
}

.logo-img {
  width: 48px;
  height: 48px;
}

.logo-text {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: white;
  letter-spacing: -0.5px;
}

.auth-card {
  width: 100%;
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  padding: var(--space-8);
  box-shadow: var(--shadow-xl);
}

.auth-footer-text {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
}
</style>
