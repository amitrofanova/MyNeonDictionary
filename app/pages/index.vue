<script setup lang="ts">
import type { DictionaryDraft, DictionaryEntry } from '~/types/dictionary'

const { data: entries, error, status, refresh } = await useFetch<DictionaryEntry[]>('/api/dictionary')
const { query, filtered } = useSearch(entries)

const isAdding = ref(false)
const saving = ref(false)
const saveError = ref<string | null>(null)

function startAdd() {
  saveError.value = null
  isAdding.value = true
}

function cancelAdd() {
  if (saving.value) {
    return
  }

  isAdding.value = false
  saveError.value = null
}

function saveErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const fetchError = error as {
      data?: { message?: string, statusMessage?: string }
      statusMessage?: string
      message?: string
    }
    return fetchError.data?.statusMessage
      || fetchError.data?.message
      || fetchError.statusMessage
      || fetchError.message
      || 'Could not save the entry.'
  }

  return 'Could not save the entry.'
}

async function onSave(draft: DictionaryDraft) {
  saving.value = true
  saveError.value = null

  try {
    await $fetch('/api/dictionary', {
      method: 'POST',
      body: draft,
    })
    query.value = ''
    await refresh()
    isAdding.value = false
  }
  catch (error: unknown) {
    saveError.value = saveErrorMessage(error)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="dictionary-list" aria-label="Dictionary">
    <p v-if="status === 'pending'" class="placeholder">
      Loading…
    </p>
    <p v-else-if="error" class="placeholder" role="alert">
      Could not load the dictionary.
    </p>
    <div v-else class="dictionary-results">
      <SearchBar v-if="entries?.length" v-model="query" />

      <ul class="card-list">
        <li v-if="isAdding">
          <WordForm
            :saving="saving"
            :error="saveError"
            @save="onSave"
            @cancel="cancelAdd"
          />
        </li>
        <li v-else>
          <button
            type="button"
            class="add-entry"
            @click="startAdd"
          >
            Add entry
          </button>
        </li>
        <li v-for="entry in filtered" :key="entry.id">
          <WordCard :entry="entry" />
        </li>
      </ul>

      <p
        v-if="!isAdding && !entries?.length"
        class="placeholder"
      >
        No entries yet.
      </p>
      <p
        v-else-if="entries?.length && !filtered.length"
        class="placeholder"
        role="status"
      >
        No matching terms.
      </p>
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

.add-entry {
  width: 100%;
  margin: 0;
  padding: var(--space-3);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-accent);
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.add-entry:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (min-width: 48rem) {
  .add-entry {
    padding: var(--space-4);
  }
}
</style>
