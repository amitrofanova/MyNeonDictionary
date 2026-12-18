import type { DictionaryEntry } from '~/types/dictionary'
import type { Progress } from '~/types/progress'

export async function useProgress() {
  const today = useState('local-today', () => '')
  const syncing = useState('progress-syncing', () => false)
  const syncBound = useState('progress-sync-bound', () => false)

  const progressFetch = useFetch<Progress>('/api/progress', {
    key: 'progress',
  })
  const entriesFetch = useFetch<DictionaryEntry[]>('/api/dictionary', {
    key: 'dictionary',
  })

  const dailyGoal = computed(() => progressFetch.data.value?.dailyGoal ?? 0)
  const streak = computed(() => progressFetch.data.value?.streak ?? 0)
  const countToday = computed(() => {
    if (!today.value) {
      return 0
    }

    return countCreatedOnLocalDay(entriesFetch.data.value ?? [], today.value)
  })

  async function syncStreak() {
    const current = progressFetch.data.value
    if (!today.value || !current || syncing.value) {
      return
    }

    const next = nextStreakState(current, countToday.value, today.value)
    if (
      next.streak === current.streak
      && next.lastCompletedDate === current.lastCompletedDate
    ) {
      return
    }

    syncing.value = true

    try {
      const updated = await $fetch<Progress>('/api/progress', {
        method: 'PUT',
        body: next,
      })
      progressFetch.data.value = updated
    }
    catch {
      // Keep the last persisted values; the next successful sync retries.
    }
    finally {
      syncing.value = false
    }
  }

  if (import.meta.client && !syncBound.value) {
    syncBound.value = true
    today.value = localDateKey()

    watch(
      [
        countToday,
        dailyGoal,
        today,
        () => progressFetch.data.value?.streak,
        () => progressFetch.data.value?.lastCompletedDate,
      ],
      () => {
        void syncStreak()
      },
    )

    void syncStreak()

    window.setInterval(() => {
      const nextDay = localDateKey()
      if (nextDay !== today.value) {
        today.value = nextDay
      }
    }, 60_000)

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') {
        return
      }

      const nextDay = localDateKey()
      if (nextDay !== today.value) {
        today.value = nextDay
      }
    })
  }

  await progressFetch
  await entriesFetch

  return {
    progress: progressFetch.data,
    progressError: progressFetch.error,
    dailyGoal,
    streak,
    countToday,
    refreshProgress: progressFetch.refresh,
  }
}
