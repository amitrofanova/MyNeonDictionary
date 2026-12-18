<script setup lang="ts">
import type { Progress } from '~/types/progress'

const { data: progress, error, status, refresh } = await useFetch<Progress>('/api/progress', {
  key: 'progress',
})

const dailyGoal = ref<number | ''>(progress.value?.dailyGoal ?? '')
const saving = ref(false)
const formError = ref<string | null>(null)
const saved = ref(false)

watch(() => progress.value?.dailyGoal, (value) => {
  if (value !== undefined && !saving.value) {
    dailyGoal.value = value
  }
})

watch(dailyGoal, () => {
  saved.value = false
})

function apiErrorMessage(error: unknown): string {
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
      || 'Could not save settings.'
  }

  return 'Could not save settings.'
}

async function onSubmit() {
  formError.value = null
  saved.value = false

  if (typeof dailyGoal.value !== 'number' || !Number.isInteger(dailyGoal.value) || dailyGoal.value < 1) {
    formError.value = 'Daily goal must be a whole number of at least 1.'
    return
  }

  saving.value = true

  try {
    await $fetch('/api/progress', {
      method: 'PUT',
      body: { dailyGoal: dailyGoal.value },
    })
    await refresh()
    saved.value = true
  }
  catch (error: unknown) {
    formError.value = apiErrorMessage(error)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="settings" aria-labelledby="settings-title">
    <h1 id="settings-title">Settings</h1>

    <p v-if="status === 'pending'" class="empty-state">
      Loading…
    </p>
    <p v-else-if="error" class="empty-state empty-state--alert" role="alert">
      Could not load settings.
    </p>
    <form
      v-else
      class="settings-form"
      @submit.prevent="onSubmit"
    >
      <div class="settings-form__field">
        <label for="daily-goal">Daily goal</label>
        <p id="daily-goal-hint" class="settings-form__hint">
          How many new entries to add each day.
        </p>
        <input
          id="daily-goal"
          v-model.number="dailyGoal"
          type="number"
          name="dailyGoal"
          min="1"
          step="1"
          inputmode="numeric"
          required
          :disabled="saving"
          aria-describedby="daily-goal-hint"
        >
      </div>

      <p
        v-if="formError"
        class="settings-form__error"
        role="alert"
      >
        {{ formError }}
      </p>
      <p
        v-else-if="saved"
        class="settings-form__saved"
        role="status"
      >
        Saved.
      </p>

      <button
        type="submit"
        class="settings-form__save"
        :disabled="saving"
      >
        {{ saving ? 'Saving…' : 'Save' }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.settings-form {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-md);
  background: var(--panel-bg);
  box-shadow: var(--panel-shadow);
}

.settings-form__field {
  display: grid;
  gap: var(--space-1);
}

.settings-form__field label {
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.settings-form__hint {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
}

.settings-form__field input {
  width: 100%;
  max-width: 8rem;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--field-border);
  border-radius: var(--radius-sm);
  background: var(--field-bg);
  color: var(--color-fg);
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--color-accent) 8%, transparent);
  transition:
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.settings-form__field input:focus {
  border-color: var(--color-accent);
  box-shadow: var(--glow-accent);
}

.settings-form__field input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.settings-form__field input:disabled {
  opacity: 0.6;
}

.settings-form__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-danger) 45%, transparent);
}

.settings-form__saved {
  font-size: var(--font-size-sm);
  color: var(--color-accent);
  text-shadow: 0 0 8px color-mix(in srgb, var(--color-accent) 55%, transparent);
}

.settings-form__save {
  justify-self: start;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
  background: var(--color-accent);
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.2;
  text-transform: uppercase;
  box-shadow: var(--glow-accent);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.settings-form__save:hover:not(:disabled),
.settings-form__save:focus-visible {
  background: color-mix(in srgb, var(--color-accent) 82%, white);
}

.settings-form__save:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  box-shadow: none;
}

.settings-form__save:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (min-width: 48rem) {
  .settings-form {
    padding: var(--space-4);
  }
}
</style>
