<script setup lang="ts">
import type { DictionaryEntry } from '~/types/dictionary'

const props = withDefaults(defineProps<{
  entry: DictionaryEntry
  busy?: boolean
  error?: string | null
}>(), {
  busy: false,
  error: null,
})

const emit = defineEmits<{
  edit: []
  delete: []
}>()

const revealed = ref(false)
const confirmingDelete = ref(false)
const panelId = `translation-${props.entry.id}`

function toggleTranslation() {
  revealed.value = !revealed.value
}

function startDelete() {
  if (props.busy) {
    return
  }

  confirmingDelete.value = true
}

function cancelDelete() {
  if (props.busy) {
    return
  }

  confirmingDelete.value = false
}

function confirmDelete() {
  if (props.busy) {
    return
  }

  confirmingDelete.value = false
  emit('delete')
}

function startEdit() {
  if (props.busy) {
    return
  }

  confirmingDelete.value = false
  emit('edit')
}
</script>

<template>
  <article class="word-card">
    <div class="word-card__top">
      <h2 class="word-card__term">{{ entry.term }}</h2>
      <div class="word-card__actions">
        <template v-if="confirmingDelete">
          <p class="word-card__confirm">Delete this entry?</p>
          <button
            type="button"
            class="word-card__delete"
            :disabled="busy"
            @click="confirmDelete"
          >
            Confirm
          </button>
          <button
            type="button"
            class="word-card__edit"
            :disabled="busy"
            @click="cancelDelete"
          >
            Cancel
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            class="word-card__edit"
            :disabled="busy"
            @click="startEdit"
          >
            Edit
          </button>
          <button
            type="button"
            class="word-card__delete"
            :disabled="busy"
            @click="startDelete"
          >
            Delete
          </button>
        </template>
      </div>
    </div>

    <p
      v-if="error"
      class="word-card__error"
      role="alert"
    >
      {{ error }}
    </p>

    <p class="word-card__definition">{{ entry.definition }}</p>

    <div v-if="entry.translation" class="word-card__translation-block">
      <button
        type="button"
        class="word-card__reveal"
        :aria-expanded="revealed"
        :aria-controls="revealed ? panelId : undefined"
        @click="toggleTranslation"
      >
        {{ revealed ? 'Hide translation' : 'Show translation' }}
      </button>
      <Transition name="reveal">
        <p
          v-if="revealed"
          :id="panelId"
          class="word-card__translation"
          lang="ru"
        >
          {{ entry.translation }}
        </p>
      </Transition>
    </div>

    <ul
      v-if="entry.examples.length"
      class="word-card__examples"
      aria-label="Examples"
    >
      <li v-for="(example, index) in entry.examples" :key="index">
        {{ example }}
      </li>
    </ul>
  </article>
</template>

<style scoped>
.word-card {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-md);
  background: var(--panel-bg);
  box-shadow: var(--panel-shadow);
  transition:
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.word-card:hover {
  border-color: var(--color-accent);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--color-accent) 40%, transparent),
    var(--glow-accent-2);
}

.word-card__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.word-card__term {
  flex: 1 1 8rem;
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: var(--font-size-md);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.3;
  text-shadow:
    0 0 2px color-mix(in srgb, var(--color-accent) 80%, white),
    0 0 8px var(--color-accent);
}

.word-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.word-card__confirm {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
}

.word-card__edit,
.word-card__delete {
  margin: 0;
  padding: 0.3rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--color-accent) 75%, transparent);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.2;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.word-card__edit:hover:not(:disabled),
.word-card__edit:focus-visible {
  background: color-mix(in srgb, var(--color-accent) 14%, transparent);
  box-shadow: var(--glow-accent);
}

.word-card__delete {
  border-color: color-mix(in srgb, var(--color-danger) 80%, transparent);
  color: var(--color-danger);
}

.word-card__delete:hover:not(:disabled),
.word-card__delete:focus-visible {
  background: color-mix(in srgb, var(--color-danger) 14%, transparent);
  box-shadow: var(--glow-danger);
}

.word-card__edit:disabled,
.word-card__delete:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  box-shadow: none;
}

.word-card__edit:focus-visible,
.word-card__delete:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.word-card__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-danger) 45%, transparent);
}

.word-card__definition {
  font-size: var(--font-size-sm);
}

.word-card__translation-block {
  display: grid;
  gap: var(--space-2);
  justify-items: start;
}

.word-card__reveal {
  margin: 0;
  padding: 0.3rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--color-accent-2) 75%, transparent);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-accent-2);
  font-family: var(--font-display);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  line-height: 1.2;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.word-card__reveal:hover,
.word-card__reveal:focus-visible {
  background: color-mix(in srgb, var(--color-accent-2) 14%, transparent);
  box-shadow: var(--glow-accent-2);
}

.word-card__reveal:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.word-card__translation {
  font-size: var(--font-size-sm);
  color: var(--color-accent-2);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-accent-2) 55%, transparent);
}

.reveal-enter-active,
.reveal-leave-active {
  transition:
    opacity var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.reveal-enter-from,
.reveal-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}

@media (prefers-reduced-motion: reduce) {
  .reveal-enter-active,
  .reveal-leave-active {
    transition: none;
  }

  .reveal-enter-from,
  .reveal-leave-to {
    transform: none;
  }
}

.word-card__examples {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--font-size-sm);
  color: var(--color-muted);
}

.word-card__examples li {
  padding-inline-start: 0.75em;
  border-inline-start: 2px solid color-mix(in srgb, var(--color-accent) 70%, transparent);
  font-style: italic;
}

@media (min-width: 48rem) {
  .word-card {
    padding: var(--space-4);
  }
}
</style>
