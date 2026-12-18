<script setup lang="ts">
const props = withDefaults(defineProps<{
  count: number
  goal: number
  error?: boolean
}>(), {
  error: false,
})

const barMax = computed(() => Math.max(props.goal, 1))
const barValue = computed(() => Math.min(props.count, barMax.value))
</script>

<template>
  <div class="daily-progress" aria-label="Daily progress">
    <p
      v-if="error"
      class="daily-progress__error"
      role="alert"
    >
      Could not load daily progress.
    </p>
    <template v-else>
      <p class="daily-progress__label">
        Today: {{ count }} / {{ goal }}
      </p>
      <progress
        v-if="goal >= 1"
        :value="barValue"
        :max="barMax"
      >
        {{ count }} / {{ goal }}
      </progress>
    </template>
  </div>
</template>

<style scoped>
.daily-progress {
  display: grid;
  gap: var(--space-2);
}

.daily-progress__label {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
}

.daily-progress__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}

.daily-progress progress {
  width: 100%;
  height: 0.5rem;
  accent-color: var(--color-accent);
}
</style>
