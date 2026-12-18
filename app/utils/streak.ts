import type { DictionaryEntry } from '~/types/dictionary'
import type { Progress } from '~/types/progress'

export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftLocalDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
  date.setDate(date.getDate() + days)
  return localDateKey(date)
}

export function isoToLocalDateKey(iso: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return localDateKey(date)
}

export function countCreatedOnLocalDay(
  entries: DictionaryEntry[],
  day: string,
): number {
  return entries.reduce((count, entry) => {
    return isoToLocalDateKey(entry.createdAt) === day ? count + 1 : count
  }, 0)
}

export function nextStreakState(
  progress: Pick<Progress, 'dailyGoal' | 'streak' | 'lastCompletedDate'>,
  countToday: number,
  today: string,
): Pick<Progress, 'streak' | 'lastCompletedDate'> {
  const yesterday = shiftLocalDateKey(today, -1)
  let streak = progress.streak
  let lastCompletedDate = progress.lastCompletedDate

  if (lastCompletedDate !== today && lastCompletedDate !== yesterday) {
    streak = 0
  }

  const metToday = progress.dailyGoal >= 1 && countToday >= progress.dailyGoal

  if (metToday && lastCompletedDate !== today) {
    streak += 1
    lastCompletedDate = today
  }
  else if (!metToday && lastCompletedDate === today) {
    streak = Math.max(0, streak - 1)
    lastCompletedDate = streak > 0 ? yesterday : null
  }

  return { streak, lastCompletedDate }
}
