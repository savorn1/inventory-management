<script setup lang="ts">
import { ref, computed, useId } from 'vue'

type Rule = (value: string) => string | boolean | null | undefined

interface Props {
  modelValue: string | number
  label?: string
  type?: string
  placeholder?: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  id?: string
  name?: string
  prefix?: string
  suffix?: string
  maxlength?: number
  showCounter?: boolean
  autocomplete?: string
  tooltip?: string
  rules?: Rule[]
  validateOn?: 'blur' | 'input' | 'none'
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  autocomplete: 'off',
  validateOn: 'blur',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'blur': [event: FocusEvent]
  'focus': [event: FocusEvent]
  'enter': [value: string]
}>()

const _autoId = useId()
const uid = computed(() => props.id ?? _autoId)

// ─── Validation ───────────────────────────────────────────────────────────────

const innerError  = ref('')
const everBlurred = ref(false)

function runRules(value: string): boolean {
  if (!props.rules?.length) { innerError.value = ''; return true }
  for (const rule of props.rules) {
    const result = rule(value)
    if (result !== true && result !== null && result !== undefined && result !== '') {
      innerError.value = result === false ? 'Invalid value' : String(result)
      return false
    }
  }
  innerError.value = ''
  return true
}

const visibleError = computed(() => innerError.value || props.error || '')

// ─── Handlers ────────────────────────────────────────────────────────────────

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  const value = props.type === 'number' ? (parseFloat(raw) || 0) : raw
  emit('update:modelValue', value)
  if (props.validateOn === 'input' || (props.validateOn === 'blur' && everBlurred.value)) {
    runRules(raw)
  }
}

function onBlur(event: FocusEvent) {
  everBlurred.value = true
  if (props.validateOn !== 'none') runRules(String(props.modelValue))
  emit('blur', event)
}

// ─── Programmatic API ────────────────────────────────────────────────────────

function validate(): boolean {
  everBlurred.value = true
  return runRules(String(props.modelValue))
}

function clearValidation() {
  innerError.value = ''
  everBlurred.value = false
}

defineExpose({ validate, clearValidation })
</script>

<template>
  <FieldWrapper :label="label" :hint="hint" :error="visibleError" :required="required" :input-id="uid" :tooltip="tooltip">
    <div
      class="flex items-center bg-white border rounded-lg transition-colors overflow-hidden"
      :class="[
        visibleError
          ? 'border-rose-400'
          : 'border-slate-200 hover:border-slate-300 focus-within:border-indigo-500',
        disabled || readonly ? 'opacity-50' : '',
      ]"
    >
      <!-- Prefix -->
      <span
        v-if="$slots.prefix || prefix"
        class="flex items-center pl-3 pr-1.5 text-sm text-slate-400 whitespace-nowrap shrink-0 select-none pointer-events-none"
      >
        <slot name="prefix">{{ prefix }}</slot>
      </span>

      <input
        :id="uid"
        :value="modelValue"
        :type="type"
        :name="name"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :maxlength="maxlength"
        :autocomplete="autocomplete"
        :required="required"
        class="flex-1 min-w-0 bg-transparent py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
        :class="[
          $slots.prefix || prefix   ? 'pl-1.5' : 'pl-3',
          $slots.suffix || suffix || showCounter ? 'pr-1.5' : 'pr-3',
          readonly ? 'cursor-not-allowed' : '',
        ]"
        @input="onInput"
        @blur="onBlur"
        @focus="emit('focus', $event)"
        @keydown.enter="emit('enter', ($event.target as HTMLInputElement).value)"
      />

      <!-- Suffix / counter -->
      <span
        v-if="$slots.suffix || suffix || showCounter"
        class="flex items-center pr-3 pl-1.5 text-sm text-slate-400 whitespace-nowrap shrink-0 pointer-events-none select-none"
      >
        <slot name="suffix">
          <template v-if="suffix">{{ suffix }}</template>
          <span v-else-if="showCounter" class="text-xs text-slate-400">
            {{ String(modelValue).length }}<span v-if="maxlength">/{{ maxlength }}</span>
          </span>
        </slot>
      </span>
    </div>
  </FieldWrapper>
</template>
