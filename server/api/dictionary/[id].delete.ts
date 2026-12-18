export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Id is required.',
    })
  }

  const dictionary = await readDictionary()
  const index = dictionary.findIndex(entry => entry.id === id)

  if (index === -1) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Entry not found.',
    })
  }

  dictionary.splice(index, 1)
  await writeDictionary(dictionary)
  setResponseStatus(event, 204)
  return null
})
