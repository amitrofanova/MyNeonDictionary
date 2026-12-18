<script setup lang="ts">
import type { DictionaryEntry } from '~/types/dictionary'

const { data: entries, error, status } = await useFetch<DictionaryEntry[]>('/api/dictionary')
const { query, filtered } = useSearch(entries)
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
    <div v-else class="dictionary-results">
      <SearchBar v-model="query" />
      <p
        v-if="!filtered.length"
        class="placeholder"
        role="status"
      >
        No matching terms.
      </p>
      <ul v-else class="card-list">
        <li v-for="entry in filtered" :key="entry.id">
          <WordCard :entry="entry" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.dictionary-results {
  display: grid;
  gap: var(--space-4);
}

.card-list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
