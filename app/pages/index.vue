<script setup lang="ts">
import type { DictionaryEntry } from '~/types/dictionary'

const { data: entries, error, status } = await useFetch<DictionaryEntry[]>('/api/dictionary')
</script>

<template>
  <section class="dictionary-list" aria-label="Dictionary">
    <p v-if="status === 'pending'" class="placeholder">
      Loading…
    </p>
    <p v-else-if="error" class="placeholder" role="alert">
      Could not load the dictionary.
    </p>
    <p v-else-if="!entries?.length" class="placeholder">
      No entries yet.
    </p>
    <ul v-else class="term-list">
      <li v-for="entry in entries" :key="entry.id">
        {{ entry.term }}
      </li>
    </ul>
  </section>
</template>

<style scoped>
.term-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.term-list li {
  font-weight: 650;
}
</style>
