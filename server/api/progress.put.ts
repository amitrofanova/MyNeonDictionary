import type { Progress } from '~/types/progress'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid body.',
    })
  }

  const payload = body as Record<string, unknown>
  const hasDailyGoal = 'dailyGoal' in payload
  const hasStreak = 'streak' in payload
  const hasLastCompletedDate = 'lastCompletedDate' in payload

  if (!hasDailyGoal && !hasStreak && !hasLastCompletedDate) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid body.',
    })
  }

  const current = await readProgress()
  const updated: Progress = { ...current }

  if (hasDailyGoal) {
    updated.dailyGoal = parseDailyGoal(payload.dailyGoal)
  }

  if (hasStreak) {
    updated.streak = parseStreak(payload.streak)
  }

  if (hasLastCompletedDate) {
    updated.lastCompletedDate = parseLastCompletedDate(payload.lastCompletedDate)
  }

  await writeProgress(updated)
  return updated
})
