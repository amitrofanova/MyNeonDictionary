<script setup lang="ts">
import type { DictionaryDraft } from '~/types/dictionary'

const props = withDefaults(defineProps<{
  saving?: boolean
  error?: string | null
  initial?: Partial<DictionaryDraft>
}>(), {
  saving: false,
  error: null,
})

const emit = defineEmits<{
  save: [draft: DictionaryDraft]
  cancel: []
}>()

const formId = useId()
const termInput = ref<HTMLInputElement | null>(null)

const term = ref(props.initial?.term ?? '')
const definition = ref(props.initial?.definition ?? '')
const translation = ref(props.initial?.translation ?? '')
const examplesText = ref((props.initial?.examples ?? []).join('\n'))
const localError = ref<string | null>(null)

onMounted(() => {
  termInput.value?.focus()
})

function parseExamples(): string[] {
  return examplesText.value.split('\n').map(line => line.trim()).filter(Boolean)
}

function onSubmit() {
  localError.value = null

  if (!term.value.trim()) {
    localError.value = 'Term is required.'
    return
  }

  if (!definition.value.trim()) {
    localError.value = 'Definition is required.'
    return
  }

  if (!translation.value.trim()) {
    localError.value = 'Translation is required.'
    return
  }

  emit('save', {
    term: term.value.trim(),
    definition: definition.value.trim(),
    translation: translation.value.trim(),
    examples: parseExamples(),
  })
}
</script>

<template>
  <form class="word-form" @submit.prevent="onSubmit">
    <div class="word-form__field">
      <label :for="`${formId}-term`">Term</label>
      <input
        :id="`${formId}-term`"
        ref="termInput"
        v-model="term"
        type="text"
        name="term"
        autocomplete="off"
        :disabled="saving"
        required
      >
    </div>

    <div class="word-form__field">
      <label :for="`${formId}-definition`">Definition</label>
      <textarea
        :id="`${formId}-definition`"
        v-model="definition"
        name="definition"
        rows="2"
        :disabled="saving"
        required
      />
    </div>

    <div class="word-form__field">
      <label :for="`${formId}-translation`">Translation</label>
      <input
        :id="`${formId}-translation`"
        v-model="translation"
        type="text"
        name="translation"
        lang="ru"
        autocomplete="off"
        :disabled="saving"
        required
      >
    </div>

    <div class="word-form__field">
      <label :for="`${formId}-examples`">Examples (one per line, optional)</label>
      <textarea
        :id="`${formId}-examples`"
        v-model="examplesText"
        name="examples"
        rows="2"
        :disabled="saving"
      />
    </div>

    <p
      v-if="localError || error"
      class="word-form__error"
      role="alert"
    >
      {{ localError || error }}
    </p>

    <div class="word-form__actions">
      <button type="submit" class="word-form__save" :disabled="saving">
        {{ saving ? 'Saving…' : 'Save' }}
      </button>
      <button
        type="button"
        class="word-form__cancel"
        :disabled="saving"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </form>
</template>

<style scoped>
.word-form {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.word-form__field {
  display: grid;
  gap: var(--space-1);
}

.word-form__field label {
  font-size: var(--font-size-sm);
  font-weight: 650;
}

.word-form__field input,
.word-form__field textarea {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  color: var(--color-fg);
}

.word-form__field textarea {
  resize: vertical;
}

.word-form__field input:focus-visible,
.word-form__field textarea:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.word-form__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}

.word-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.word-form__save,
.word-form__cancel {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.word-form__save {
  border: 1px solid var(--color-accent);
  background: var(--color-accent);
  color: var(--color-bg);
}

.word-form__cancel {
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-fg);
}

.word-form__save:disabled,
.word-form__cancel:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.word-form__save:focus-visible,
.word-form__cancel:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (min-width: 48rem) {
  .word-form {
    padding: var(--space-4);
  }
}
</style>
