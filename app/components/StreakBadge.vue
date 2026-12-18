<script setup lang="ts">
withDefaults(defineProps<{
  streak: number
  error?: boolean
}>(), {
  error: false,
})
</script>

<template>
  <p class="streak-badge" aria-label="Daily streak">
    Streak: {{ error ? '—' : streak }}
  </p>
</template>
