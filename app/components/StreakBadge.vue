<script setup lang="ts">
withDefaults(defineProps<{
  streak: number
  error?: boolean
  celebrating?: boolean
}>(), {
  error: false,
  celebrating: false,
})
</script>

<template>
  <p
    class="streak-badge"
    :class="{ 'is-celebrating': celebrating }"
    aria-label="Daily streak"
  >
    Streak: {{ error ? '—' : streak }}
  </p>
</template>
