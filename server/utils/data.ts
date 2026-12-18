import { readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { DictionaryDraft, DictionaryEntry } from '~/types/dictionary'
import type { Progress } from '~/types/progress'

const dataDir = join(process.cwd(), 'server/data')

async function readJson(filename: string): Promise<unknown> {
  try {
    const raw = await readFile(join(dataDir, filename), 'utf8')
    return JSON.parse(raw)
  }
  catch {
    throw createError({
      statusCode: 500,
      statusMessage: `Could not read ${filename}`,
    })
  }
}

export function normalizeTerm(term: string): string {
  return term.trim()
}

export function hasDuplicateTerm(
  entries: DictionaryEntry[],
  term: string,
  exceptId?: string,
): boolean {
  const needle = normalizeTerm(term).toLowerCase()
  return entries.some(
    entry => entry.id !== exceptId && entry.term.trim().toLowerCase() === needle,
  )
}

export function normalizeExamples(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.split('\n').map(line => line.trim()).filter(Boolean)
  }

  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter((item): item is string => typeof item === 'string')
    .map(item => item.trim())
    .filter(Boolean)
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: `${field} is required.`,
    })
  }

  return value.trim()
}

export function parseDictionaryDraft(body: unknown): DictionaryDraft {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid body.',
    })
  }

  const payload = body as Record<string, unknown>

  return {
    term: normalizeTerm(requiredString(payload.term, 'Term')),
    definition: requiredString(payload.definition, 'Definition'),
    translation: requiredString(payload.translation, 'Translation'),
    examples: normalizeExamples(payload.examples),
  }
}

async function writeJson(filename: string, data: unknown): Promise<void> {
  const path = join(dataDir, filename)
  const tmp = `${path}.tmp`

  try {
    await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
    await rename(tmp, path)
  }
  catch {
    throw createError({
      statusCode: 500,
      statusMessage: `Could not write ${filename}`,
    })
  }
}

export async function readDictionary(): Promise<DictionaryEntry[]> {
  const data = await readJson('dictionary.json')
  if (!Array.isArray(data)) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Invalid dictionary data',
    })
  }
  return data as DictionaryEntry[]
}

export async function writeDictionary(entries: DictionaryEntry[]): Promise<void> {
  await writeJson('dictionary.json', entries)
}

export function parseDailyGoal(value: unknown): number {
  const n = typeof value === 'string' && value.trim() !== ''
    ? Number(value)
    : value

  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Daily goal must be a whole number of at least 1.',
    })
  }

  return n
}

export function parseStreak(value: unknown): number {
  const n = typeof value === 'string' && value.trim() !== ''
    ? Number(value)
    : value

  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Streak must be a whole number of at least 0.',
    })
  }

  return n
}

export function parseLastCompletedDate(value: unknown): string | null {
  if (value === null) {
    return null
  }

  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Last completed date must be YYYY-MM-DD or null.',
    })
  }

  const [year, month, day] = value.split('-').map(Number) as [number, number, number]
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Last completed date must be YYYY-MM-DD or null.',
    })
  }

  return value
}

export async function readProgress(): Promise<Progress> {
  const data = await readJson('progress.json')
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Invalid progress data',
    })
  }
  return data as Progress
}

export async function writeProgress(progress: Progress): Promise<void> {
  await writeJson('progress.json', progress)
}
