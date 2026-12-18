import type { DictionaryEntry } from '~/types/dictionary'

export default defineEventHandler(async (event) => {
  const draft = parseDictionaryDraft(await readBody(event))
  const dictionary = await readDictionary()

  if (hasDuplicateTerm(dictionary, draft.term)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'That term already exists.',
    })
  }

  const now = new Date().toISOString()
  const entry: DictionaryEntry = {
    id: crypto.randomUUID(),
    term: draft.term,
    definition: draft.definition,
    translation: draft.translation,
    examples: draft.examples,
    createdAt: now,
    updatedAt: now,
  }

  dictionary.unshift(entry)
  await writeDictionary(dictionary)
  setResponseStatus(event, 201)
  return entry
})
