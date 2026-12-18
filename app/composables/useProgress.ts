import type { DictionaryEntry } from '~/types/dictionary'
import type { Progress } from '~/types/progress'
import { readCssDuration } from '~/utils/motion'

export async function useProgress() {
  const today = useState('local-today', () => '')
  const syncing = useState('progress-syncing', () => false)
  const syncBound = useState('progress-sync-bound', () => false)
  let syncAgain = false

  const progressFetch = useFetch<Progress>('/api/progress', {
    key: 'progress',
  })
  const entriesFetch = useFetch<DictionaryEntry[]>('/api/dictionary', {
    key: 'dictionary',
  })

  const dailyGoal = computed(() => progressFetch.data.value?.dailyGoal ?? 0)
  const streak = computed(() => progressFetch.data.value?.streak ?? 0)
  const goalCelebrating = useState('goal-celebrating', () => false)
  const streakCelebrating = useState('streak-celebrating', () => false)
  const countToday = computed(() => {
    if (!today.value) {
      return 0
    }

    return countCreatedOnLocalDay(entriesFetch.data.value ?? [], today.value)
  })

  async function syncStreak() {
    const current = progressFetch.data.value
    if (!today.value || !current || entriesFetch.data.value == null) {
      return
    }

    if (syncing.value) {
      syncAgain = true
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
      if (syncAgain) {
        syncAgain = false
        void syncStreak()
      }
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
        () => entriesFetch.data.value,
        () => progressFetch.data.value?.streak,
        () => progressFetch.data.value?.lastCompletedDate,
      ],
      () => {
        void syncStreak()
      },
    )

    void syncStreak()

    const timers = { goal: 0, streak: 0 }

    function pulse(flag: { value: boolean }, key: 'goal' | 'streak') {
      const ms = readCssDuration('--duration-celebrate')
      if (ms <= 0) {
        return
      }

      flag.value = true
      window.clearTimeout(timers[key])
      timers[key] = window.setTimeout(() => {
        flag.value = false
      }, ms)
    }

    watch(countToday, (count, previous) => {
      const goal = dailyGoal.value
      if (goal < 1 || count < goal) {
        goalCelebrating.value = false
        window.clearTimeout(timers.goal)
        return
      }

      if (previous !== undefined && previous < goal) {
        pulse(goalCelebrating, 'goal')
      }
    })

    watch(streak, (value, previous) => {
      if (previous === undefined || value <= previous) {
        return
      }

      pulse(streakCelebrating, 'streak')
    })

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
    goalCelebrating,
    streakCelebrating,
    refreshProgress: progressFetch.refresh,
  }
}
