<template>
  <div v-if="type === 'spinner'" class="loader-spinner" :style="spinnerStyle" role="status">
    <span class="sr-only">Chargement…</span>
  </div>

  <div v-else-if="type === 'skeleton'" class="skeleton-wrapper">
    <template v-if="variant === 'text'">
      <div
        v-for="i in lines"
        :key="i"
        class="skeleton skeleton--text"
        :style="{ width: i === lines ? '60%' : '100%' }"
      />
    </template>

    <div v-else-if="variant === 'card'" class="skeleton-card">
      <div class="skeleton skeleton--rect" style="height: 180px;" />
      <div class="skeleton-card-body">
        <div class="skeleton skeleton--text" style="width: 70%;" />
        <div class="skeleton skeleton--text" style="width: 90%;" />
        <div class="skeleton skeleton--text" style="width: 50%;" />
      </div>
    </div>

    <div v-else-if="variant === 'list'">
      <div v-for="i in lines" :key="i" class="skeleton-list-item">
        <div class="skeleton skeleton--circle" style="width: 40px; height: 40px;" />
        <div class="skeleton-list-content">
          <div class="skeleton skeleton--text" style="width: 40%;" />
          <div class="skeleton skeleton--text" style="width: 70%;" />
        </div>
      </div>
    </div>

    <div v-else>
      <div class="skeleton skeleton--rect" :style="{ width, height }" />
    </div>
  </div>

  <!-- Overlay plein écran -->
  <div v-else-if="type === 'overlay'" class="loader-overlay" role="status">
    <div class="loader-overlay-content">
      <div class="loader-spinner loader-spinner--white" />
      <p v-if="text" class="loader-overlay-text">{{ text }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type LoaderType = 'spinner' | 'skeleton' | 'overlay';
type SkeletonVariant = 'text' | 'card' | 'list' | 'rect';

interface Props {
  type?: LoaderType;
  variant?: SkeletonVariant;
  size?: number;
  lines?: number;
  width?: string;
  height?: string;
  text?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'spinner',
  variant: 'text',
  size: 24,
  lines: 3,
  width: '100%',
  height: '20px',
});

const spinnerStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  borderWidth: `${Math.max(2, props.size / 10)}px`,
}));
</script>

<style scoped>
/* Spinner */
.loader-spinner {
  border-style: solid;
  border-color: var(--gray-200);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
  flex-shrink: 0;
}

.loader-spinner--white {
  border-color: rgba(255,255,255,0.3);
  border-top-color: white;
  width: 40px;
  height: 40px;
  border-width: 4px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Skeleton */
.skeleton {
  background: linear-gradient(
    90deg,
    var(--gray-100) 25%,
    var(--gray-200) 37%,
    var(--gray-100) 63%
  );
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: var(--radius-md);
}

@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

.skeleton--text {
  height: 16px;
  margin-bottom: var(--space-2);
}

.skeleton--rect {
  border-radius: var(--radius-lg);
}

.skeleton--circle {
  border-radius: 50%;
  flex-shrink: 0;
}

.skeleton-wrapper { width: 100%; }

.skeleton-card { border: 1px solid var(--color-border); border-radius: var(--radius-xl); overflow: hidden; }
.skeleton-card-body { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); }

.skeleton-list-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}

.skeleton-list-content { flex: 1; display: flex; flex-direction: column; gap: var(--space-2); }

/* Overlay */
.loader-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(2px);
}

.loader-overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.loader-overlay-text {
  color: white;
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
}
</style>
