<script setup lang="ts">
const props = withDefaults(defineProps<{
  count: number
  goal: number
  error?: boolean
  celebrating?: boolean
}>(), {
  error: false,
  celebrating: false,
})

const barMax = computed(() => Math.max(props.goal, 1))
const barValue = computed(() => Math.min(props.count, barMax.value))
const met = computed(() => props.goal >= 1 && props.count >= props.goal)
</script>

<template>
  <div
    class="daily-progress"
    :class="{ 'is-met': met && !error, 'is-celebrating': celebrating && met && !error }"
    aria-label="Daily progress"
  >
    <p
      v-if="error"
      class="empty-state empty-state--alert"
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
      <p
        v-if="met"
        class="daily-progress__status"
        role="status"
      >
        Daily goal met
      </p>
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

.daily-progress.is-met .daily-progress__label,
.daily-progress__status {
  color: var(--color-streak);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-streak) 65%, transparent);
}

.daily-progress__status {
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.daily-progress.is-celebrating .daily-progress__status {
  animation: status-in var(--duration-med) var(--ease-out);
}

.daily-progress.is-met progress {
  border-color: var(--color-streak);
  box-shadow: var(--glow-streak);
}

.daily-progress.is-met progress::-webkit-progress-value {
  background: linear-gradient(90deg, var(--color-streak), var(--color-accent));
}

.daily-progress.is-met progress::-moz-progress-bar {
  background: linear-gradient(90deg, var(--color-streak), var(--color-accent));
}

.daily-progress.is-celebrating {
  animation: goal-flash var(--duration-celebrate) var(--ease-out);
}

@keyframes status-in {
  from {
    opacity: 0;
    transform: translateY(-0.25rem);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes goal-flash {
  0%,
  100% {
    filter: brightness(1);
  }

  35% {
    filter: brightness(1.45);
  }
}

@media (prefers-reduced-motion: reduce) {
  .daily-progress.is-celebrating,
  .daily-progress.is-celebrating .daily-progress__status {
    animation: none;
  }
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
