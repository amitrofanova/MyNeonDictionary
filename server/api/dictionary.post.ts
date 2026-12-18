import type { DictionaryEntry } from '~/types/dictionary'

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: `${field} is required.`,
    })
  }

  return value.trim()
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid body.',
    })
  }

  const payload = body as Record<string, unknown>
  const term = normalizeTerm(requiredString(payload.term, 'Term'))
  const definition = requiredString(payload.definition, 'Definition')
  const translation = requiredString(payload.translation, 'Translation')
  const examples = normalizeExamples(payload.examples)

  const dictionary = await readDictionary()

  if (hasDuplicateTerm(dictionary, term)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'That term already exists.',
    })
  }

  const now = new Date().toISOString()
  const entry: DictionaryEntry = {
    id: crypto.randomUUID(),
    term,
    definition,
    translation,
    examples,
    createdAt: now,
    updatedAt: now,
  }

  dictionary.unshift(entry)
  await writeDictionary(dictionary)
  setResponseStatus(event, 201)
  return entry
})
