import type { DictionaryEntry } from '~/types/dictionary'

export function useSearch(entries: MaybeRefOrGetter<DictionaryEntry[] | null | undefined>) {
  const query = ref('')

  const filtered = computed(() => {
    const list = toValue(entries) ?? []
    const needle = query.value.trim().toLowerCase()
    if (!needle) {
      return list
    }
    return list.filter(entry => entry.term.toLowerCase().includes(needle))
  })

  return { query, filtered }
}
