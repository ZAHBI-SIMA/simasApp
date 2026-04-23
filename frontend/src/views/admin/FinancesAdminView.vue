<template>
  <div class="placeholder-view">
    <div class="placeholder-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <line x1="12" y1="1" x2="12" y2="23"></line>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
      </svg>
    </div>
    <h1>Finances</h1>
    <p>Le module finances sera disponible prochainement.</p>
  </div>
</template>

<style scoped>
.placeholder-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: var(--space-4);
  text-align: center;
  color: var(--color-text-secondary);
}
.placeholder-icon svg {
  width: 64px;
  height: 64px;
  opacity: 0.3;
  color: var(--color-primary);
}
h1 {
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-primary);
}
p { margin: 0; font-size: var(--text-sm); }
</style>
