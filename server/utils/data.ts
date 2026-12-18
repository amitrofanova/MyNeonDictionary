import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { DictionaryEntry } from '~/types/dictionary'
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
