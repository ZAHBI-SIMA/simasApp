<template>
  <span :class="badgeClasses">
    <span v-if="dot" class="badge-dot" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type Variant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
type Size = 'sm' | 'md';

// Mapping statuts SIMAS → variants
const STATUS_MAP: Record<string, Variant> = {
  ACTIVE:          'success',
  PENDING_PAYMENT: 'warning',
  DRAFT:           'default',
  NOT_ELIGIBLE:    'error',
  SUSPENDED:       'warning',
  EXPIRED:         'default',
  CANCELLED:       'error',
  DECLARED:        'info',
  UNDER_REVIEW:    'warning',
  MISSING_DOCUMENTS: 'warning',
  VALIDATED:       'success',
  REJECTED:        'error',
  COMPENSATED:     'success',
};

interface Props {
  variant?: Variant;
  status?: string;       // Statut SIMAS auto-mappé
  size?: Size;
  dot?: boolean;         // Point coloré avant le texte
  pill?: boolean;        // Bords arrondis complets
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  dot: false,
  pill: true,
});

const resolvedVariant = computed<Variant>(() => {
  if (props.status && STATUS_MAP[props.status]) {
    return STATUS_MAP[props.status];
  }
  return props.variant;
});

const badgeClasses = computed(() => [
  'badge',
  `badge--${resolvedVariant.value}`,
  `badge--${props.size}`,
  { 'badge--pill': props.pill },
]);
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-family: var(--font-sans);
  font-weight: var(--font-semibold);
  white-space: nowrap;
}

/* Tailles */
.badge--sm {
  font-size: 0.6875rem; /* 11px */
  padding: 2px var(--space-2);
  border-radius: var(--radius-sm);
}

.badge--md {
  font-size: var(--text-xs);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
}

.badge--pill {
  border-radius: var(--radius-full);
}

/* Variantes */
.badge--default {
  background: var(--gray-100);
  color: var(--gray-600);
}

.badge--primary {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.badge--success {
  background: var(--green-100);
  color: #065f46;
}

.badge--warning {
  background: var(--yellow-100);
  color: #92400e;
}

.badge--error {
  background: var(--red-100);
  color: #991b1b;
}

.badge--info {
  background: var(--blue-100);
  color: var(--blue-700);
}

/* Dot */
.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}
</style>
