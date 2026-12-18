export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid body.',
    })
  }

  const dailyGoal = parseDailyGoal((body as Record<string, unknown>).dailyGoal)
  const current = await readProgress()
  const updated = {
    ...current,
    dailyGoal,
  }

  await writeProgress(updated)
  return updated
})
