export type DictionaryDraft = {
  term: string
  definition: string
  translation: string
  examples: string[]
}

export type DictionaryEntry = DictionaryDraft & {
  id: string
  createdAt: string
  updatedAt: string
}
