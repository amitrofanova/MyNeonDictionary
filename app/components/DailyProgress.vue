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
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.daily-progress__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-danger) 45%, transparent);
}

.daily-progress progress {
  width: 100%;
  height: 0.65rem;
  border: 1px solid color-mix(in srgb, var(--color-accent) 75%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-bg) 55%, transparent);
  box-shadow: var(--glow-accent);
  overflow: hidden;
  appearance: none;
}

.daily-progress progress::-webkit-progress-bar {
  background: transparent;
  border-radius: 999px;
}

.daily-progress progress::-webkit-progress-value {
  border-radius: 999px;
  background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}

.daily-progress progress::-moz-progress-bar {
  border-radius: 999px;
  background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
</style>
