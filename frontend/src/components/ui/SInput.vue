<template>
  <div class="s-input-wrapper" :class="wrapperClasses">
    <!-- Label -->
    <label v-if="label" :for="inputId" class="s-input-label">
      {{ label }}
      <span v-if="required" class="s-input-required" aria-hidden="true">*</span>
    </label>

    <!-- Input container -->
    <div class="s-input-container">
      <!-- Icône gauche -->
      <span v-if="$slots['icon-left']" class="s-input-icon s-input-icon--left">
        <slot name="icon-left" />
      </span>

      <!-- Input / Textarea -->
      <component
        :is="type === 'textarea' ? 'textarea' : 'input'"
        :id="inputId"
        :type="type !== 'textarea' ? type : undefined"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :autocomplete="autocomplete"
        :rows="type === 'textarea' ? rows : undefined"
        :class="inputClasses"
        :aria-describedby="helpText || errorMessage ? `${inputId}-hint` : undefined"
        :aria-invalid="hasError ? 'true' : undefined"
        v-bind="$attrs"
        @input="onInput"
        @blur="onBlur"
        @focus="isFocused = true"
      />

      <!-- Icône droite -->
      <span v-if="$slots['icon-right']" class="s-input-icon s-input-icon--right">
        <slot name="icon-right" />
      </span>
    </div>

    <!-- Message d'aide ou d'erreur -->
    <p
      v-if="errorMessage || helpText"
      :id="`${inputId}-hint`"
      class="s-input-hint"
      :class="{ 's-input-hint--error': hasError }"
      role="alert"
      aria-live="polite"
    >
      {{ errorMessage || helpText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';

interface Props {
  modelValue?: string | number;
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'date' | 'textarea';
  disabled?: boolean;
  required?: boolean;
  errorMessage?: string;
  helpText?: string;
  autocomplete?: string;
  rows?: number;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  required: false,
  rows: 4,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  blur: [event: FocusEvent];
}>();

const generatedId = useId();
const inputId = computed(() => props.id || generatedId);
const isFocused = ref(false);
const hasError = computed(() => !!props.errorMessage);

const wrapperClasses = computed(() => ({
  's-input-wrapper--error': hasError.value,
  's-input-wrapper--disabled': props.disabled,
}));

const inputClasses = computed(() => [
  's-input',
  {
    's-input--error': hasError.value,
    's-input--with-left': false,
    's-input--textarea': props.type === 'textarea',
  },
]);

const onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
};

const onBlur = (event: FocusEvent) => {
  isFocused.value = false;
  emit('blur', event);
};
</script>

<style scoped>
.s-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* Label */
.s-input-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.s-input-required {
  color: var(--color-error);
  font-size: var(--text-base);
  line-height: 1;
}

/* Container */
.s-input-container {
  position: relative;
  display: flex;
  align-items: center;
}

/* Input */
.s-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  color: var(--color-text);
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  appearance: none;
  min-height: 48px; /* Accessibilité touch */
}

.s-input:focus {
  outline: none;
  border-color: var(--color-border-focus);
  box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.12);
}

.s-input::placeholder {
  color: var(--color-text-disabled);
}

.s-input--error {
  border-color: var(--color-error);
}

.s-input--error:focus {
  border-color: var(--color-error);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}

.s-input--textarea {
  min-height: 120px;
  resize: vertical;
  align-self: flex-start;
}

/* Disabled */
.s-input-wrapper--disabled .s-input {
  background: var(--gray-100);
  color: var(--color-text-disabled);
  cursor: not-allowed;
}

/* Icons */
.s-input-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  pointer-events: none;
}

.s-input-icon--left { left: var(--space-3); }
.s-input-icon--right { right: var(--space-3); }

/* Hint */
.s-input-hint {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.s-input-hint--error {
  color: var(--color-error);
  font-weight: var(--font-medium);
}
</style>
