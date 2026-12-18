<script setup lang="ts">
const query = defineModel<string>({ default: '' })
</script>

<template>
  <div class="search">
    <label for="dictionary-search">Search</label>
    <input
      id="dictionary-search"
      v-model="query"
      type="search"
      name="q"
      placeholder="Search by term"
      autocomplete="off"
      spellcheck="false"
    >
  </div>
</template>

<style scoped>
.search {
  display: grid;
  gap: var(--space-2);
}

.search label {
  font-size: var(--font-size-sm);
  font-weight: 650;
}

.search input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  color: var(--color-fg);
  appearance: none;
}

.search input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.search input::placeholder {
  color: var(--color-muted);
}
</style>
