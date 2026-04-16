<template>
  <component
    :is="as"
    :href="as === 'a' ? href : undefined"
    :to="as === 'RouterLink' ? to : undefined"
    :type="as === 'button' ? type : undefined"
    :disabled="disabled || loading"
    :class="buttonClasses"
    v-bind="$attrs"
    @click="handleClick"
  >
    <!-- Spinner loading -->
    <span v-if="loading" class="btn-spinner" aria-hidden="true" />

    <!-- Icon gauche -->
    <span v-if="iconLeft && !loading" class="btn-icon btn-icon--left">
      <slot name="icon-left">{{ iconLeft }}</slot>
    </span>

    <!-- Contenu -->
    <span v-if="$slots.default" class="btn-content">
      <slot />
    </span>

    <!-- Icon droit -->
    <span v-if="iconRight" class="btn-icon btn-icon--right">
      <slot name="icon-right">{{ iconRight }}</slot>
    </span>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  iconLeft?: string;
  iconRight?: string;
  as?: 'button' | 'a' | 'RouterLink';
  href?: string;
  to?: string | object;
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  fullWidth: false,
  as: 'button',
  type: 'button',
});

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const buttonClasses = computed(() => [
  'btn',
  `btn--${props.variant}`,
  `btn--${props.size}`,
  {
    'btn--loading': props.loading,
    'btn--disabled': props.disabled || props.loading,
    'btn--full': props.fullWidth,
  },
]);

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event);
  }
};
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-family: var(--font-sans);
  font-weight: var(--font-semibold);
  border-radius: var(--radius-lg);
  border: 2px solid transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
  text-decoration: none;
  position: relative;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}

/* ── Tailles ───────────────────────────────────────── */
.btn--sm {
  font-size: var(--text-sm);
  padding: var(--space-2) var(--space-4);
  min-height: 36px;
}

.btn--md {
  font-size: var(--text-base);
  padding: var(--space-3) var(--space-6);
  min-height: 44px; /* Accessibilité touch */
}

.btn--lg {
  font-size: var(--text-lg);
  padding: var(--space-4) var(--space-8);
  min-height: 52px;
}

/* ── Variantes ──────────────────────────────────────── */
.btn--primary {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.btn--primary:hover:not(.btn--disabled) {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn--secondary {
  background: var(--color-secondary);
  color: white;
  border-color: var(--color-secondary);
}

.btn--secondary:hover:not(.btn--disabled) {
  background: var(--color-secondary-hover);
  border-color: var(--color-secondary-hover);
  transform: translateY(-1px);
}

.btn--outline {
  background: transparent;
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.btn--outline:hover:not(.btn--disabled) {
  background: var(--color-primary-light);
}

.btn--ghost {
  background: transparent;
  color: var(--color-text);
  border-color: transparent;
}

.btn--ghost:hover:not(.btn--disabled) {
  background: var(--gray-100);
}

.btn--danger {
  background: var(--color-error);
  color: white;
  border-color: var(--color-error);
}

.btn--danger:hover:not(.btn--disabled) {
  background: #dc2626;
  border-color: #dc2626;
  transform: translateY(-1px);
}

/* ── États ──────────────────────────────────────────── */
.btn--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.btn--full { width: 100%; }

/* ── Spinner ────────────────────────────────────────── */
.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  flex-shrink: 0;
}

.btn--outline .btn-spinner,
.btn--ghost .btn-spinner {
  border-color: rgba(0, 75, 156, 0.2);
  border-top-color: var(--color-primary);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.btn-icon { display: inline-flex; align-items: center; font-size: 1.1em; }
.btn-content { display: inline-flex; align-items: center; }
</style>
