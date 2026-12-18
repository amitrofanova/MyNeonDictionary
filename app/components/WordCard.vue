<script setup lang="ts">
import type { DictionaryEntry } from '~/types/dictionary'

const props = defineProps<{
  entry: DictionaryEntry
}>()

const revealed = ref(false)
const panelId = `translation-${props.entry.id}`

function toggleTranslation() {
  revealed.value = !revealed.value
}
</script>

<template>
  <article class="word-card">
    <h2 class="word-card__term">{{ entry.term }}</h2>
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
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.word-card__term {
  font-size: var(--font-size-md);
  font-weight: 700;
  line-height: 1.3;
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
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-accent);
  font-size: var(--font-size-sm);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.word-card__reveal:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.word-card__translation {
  font-size: var(--font-size-sm);
  color: var(--color-accent);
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
  border-inline-start: 2px solid var(--color-border);
  font-style: italic;
}

@media (min-width: 48rem) {
  .word-card {
    padding: var(--space-4);
  }
}
</style>
