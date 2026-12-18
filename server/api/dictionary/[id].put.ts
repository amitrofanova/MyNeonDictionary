import type { DictionaryEntry } from '~/types/dictionary'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Id is required.',
    })
  }

  const draft = parseDictionaryDraft(await readBody(event))
  const dictionary = await readDictionary()
  const index = dictionary.findIndex(entry => entry.id === id)
  const current = index === -1 ? undefined : dictionary[index]

  if (!current) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Entry not found.',
    })
  }

  if (hasDuplicateTerm(dictionary, draft.term, id)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'That term already exists.',
    })
  }

  const updated: DictionaryEntry = {
    ...current,
    ...draft,
    id: current.id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  }

  dictionary[index] = updated
  await writeDictionary(dictionary)
  return updated
})
