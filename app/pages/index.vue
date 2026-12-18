<script setup lang="ts">
import type { DictionaryDraft, DictionaryEntry } from '~/types/dictionary'
import { readCssDuration } from '~/utils/motion'

const dictionaryFetch = useFetch<DictionaryEntry[]>('/api/dictionary', {
  key: 'dictionary',
})
const progressState = useProgress()
const { data: entries, error, status, refresh } = await dictionaryFetch
const { countToday, dailyGoal, progressError, goalCelebrating } = await progressState
const { query, filtered } = useSearch(entries)

const isAdding = ref(false)
const arrivedId = ref<string | null>(null)
let arriveTimer = 0
const editingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const errorEntryId = ref<string | null>(null)
const saving = ref(false)
const saveError = ref<string | null>(null)

const isBusy = computed(() => saving.value || deletingId.value !== null)

function startAdd() {
  if (isBusy.value) {
    return
  }

  editingId.value = null
  errorEntryId.value = null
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

function startEdit(id: string) {
  if (isBusy.value) {
    return
  }

  isAdding.value = false
  errorEntryId.value = null
  saveError.value = null
  editingId.value = id
}

function cancelEdit() {
  if (saving.value) {
    return
  }

  editingId.value = null
  saveError.value = null
}

function apiErrorMessage(error: unknown, fallback: string): string {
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
      || fallback
  }

  return fallback
}

function entryPath(id: string) {
  return `/api/dictionary/${encodeURIComponent(id)}`
}

function markArrived(id: string) {
  arrivedId.value = id
  window.clearTimeout(arriveTimer)
  const ms = readCssDuration('--duration-celebrate')
  arriveTimer = window.setTimeout(() => {
    if (arrivedId.value === id) {
      arrivedId.value = null
    }
  }, Number.isFinite(ms) ? ms : 0)
}

onUnmounted(() => {
  window.clearTimeout(arriveTimer)
})

async function onSave(draft: DictionaryDraft) {
  saving.value = true
  saveError.value = null

  try {
    const created = await $fetch<DictionaryEntry>('/api/dictionary', {
      method: 'POST',
      body: draft,
    })
    query.value = ''
    await refresh()
    isAdding.value = false
    markArrived(created.id)
  }
  catch (error: unknown) {
    saveError.value = apiErrorMessage(error, 'Could not save the entry.')
  }
  finally {
    saving.value = false
  }
}

async function onUpdate(id: string, draft: DictionaryDraft) {
  saving.value = true
  saveError.value = null

  try {
    await $fetch(entryPath(id), {
      method: 'PUT',
      body: draft,
    })
    await refresh()
    editingId.value = null
  }
  catch (error: unknown) {
    saveError.value = apiErrorMessage(error, 'Could not save the entry.')
  }
  finally {
    saving.value = false
  }
}

async function onDelete(id: string) {
  if (isBusy.value) {
    return
  }

  deletingId.value = id
  errorEntryId.value = null
  saveError.value = null

  try {
    await $fetch(entryPath(id), {
      method: 'DELETE',
    })
    if (editingId.value === id) {
      editingId.value = null
    }
    await refresh()
  }
  catch (error: unknown) {
    errorEntryId.value = id
    saveError.value = apiErrorMessage(error, 'Could not delete the entry.')
  }
  finally {
    deletingId.value = null
  }
}
</script>

<template>
  <section class="dictionary-list" aria-label="Dictionary">
    <p v-if="status === 'pending'" class="empty-state">
      Loading…
    </p>
    <p v-else-if="error" class="empty-state empty-state--alert" role="alert">
      Could not load the dictionary.
    </p>
    <div v-else class="dictionary-results">
      <ClientOnly>
        <DailyProgress
          :count="countToday"
          :goal="dailyGoal"
          :error="Boolean(progressError)"
          :celebrating="goalCelebrating"
        />
        <template #fallback>
          <p class="placeholder">Today: —</p>
        </template>
      </ClientOnly>

      <SearchBar v-if="entries?.length" v-model="query" />

      <TransitionGroup tag="ul" name="row" class="card-list">
        <li v-if="isAdding" key="composer">
          <WordForm
            :saving="saving"
            :error="saveError"
            @save="onSave"
            @cancel="cancelAdd"
          />
        </li>
        <li v-else key="add">
          <button
            type="button"
            class="add-entry"
            :disabled="isBusy"
            @click="startAdd"
          >
            Add entry
          </button>
        </li>
        <li
          v-for="entry in filtered"
          :key="entry.id"
          :class="{ 'is-arrived': arrivedId === entry.id }"
        >
          <WordForm
            v-if="editingId === entry.id"
            :initial="entry"
            :saving="saving"
            :error="saveError"
            @save="draft => onUpdate(entry.id, draft)"
            @cancel="cancelEdit"
          />
          <WordCard
            v-else
            :entry="entry"
            :busy="deletingId === entry.id"
            :error="errorEntryId === entry.id ? saveError : null"
            @edit="startEdit(entry.id)"
            @delete="onDelete(entry.id)"
          />
        </li>
      </TransitionGroup>

      <p
        v-if="!isAdding && !entries?.length"
        class="empty-state"
      >
        No entries yet.
      </p>
      <p
        v-else-if="entries?.length && !filtered.length"
        class="empty-state"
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
  position: relative;
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.row-enter-active {
  transition:
    opacity var(--duration-row) var(--ease-out),
    transform var(--duration-row) var(--ease-out);
}

.row-leave-active {
  position: absolute;
  z-index: 1;
  left: 0;
  right: 0;
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.row-enter-from {
  opacity: 0;
  transform: translateY(-0.75rem);
}

.row-leave-to {
  opacity: 0;
}

.row-move {
  transition: transform var(--duration-row) var(--ease-out);
}

.row-enter-active :deep(.word-form),
.is-arrived :deep(.word-card) {
  animation: row-glow var(--duration-celebrate) var(--ease-out);
}

@keyframes row-glow {
  0% {
    box-shadow:
      inset 0 0 0 1px var(--color-accent),
      0 0 28px var(--color-accent);
  }

  100% {
    box-shadow: var(--panel-shadow);
  }
}

@media (prefers-reduced-motion: reduce) {
  .row-enter-active,
  .row-leave-active,
  .row-move {
    transition: none;
  }

  .row-enter-from,
  .row-leave-to {
    transform: none;
  }

  .row-enter-active :deep(.word-form),
  .is-arrived :deep(.word-card) {
    animation: none;
  }
}

.add-entry {
  width: 100%;
  margin: 0;
  padding: var(--space-3);
  border: 1px dashed var(--color-accent);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-accent) 6%, transparent);
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-align: left;
  text-transform: uppercase;
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--color-accent) 12%, transparent);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.add-entry:hover:not(:disabled),
.add-entry:focus-visible {
  background: color-mix(in srgb, var(--color-accent) 14%, transparent);
  box-shadow: var(--glow-accent);
}

.add-entry:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  box-shadow: none;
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
