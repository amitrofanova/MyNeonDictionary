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
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.search input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--field-border);
  border-radius: var(--radius-sm);
  background: var(--field-bg);
  color: var(--color-fg);
  font-family: var(--font-display);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--color-accent) 8%, transparent);
  appearance: none;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.search input:focus {
  border-color: var(--color-accent);
  box-shadow: var(--glow-accent);
}

.search input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.search input::placeholder {
  color: var(--color-muted);
}
</style>
