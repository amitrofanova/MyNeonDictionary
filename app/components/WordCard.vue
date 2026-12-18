<script setup lang="ts">
import type { DictionaryEntry } from '~/types/dictionary'

defineProps<{
  entry: DictionaryEntry
}>()
</script>

<template>
  <article class="word-card">
    <h2 class="word-card__term">{{ entry.term }}</h2>
    <p class="word-card__definition">{{ entry.definition }}</p>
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
