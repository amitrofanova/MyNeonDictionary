export function readCssDuration(name: string): number {
  if (!import.meta.client) {
    return 0
  }

  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const match = /^([\d.]+)(ms|s)?$/.exec(raw)
  if (!match) {
    return 0
  }

  const value = Number(match[1])
  if (!Number.isFinite(value)) {
    return 0
  }

  return match[2] === 's' ? value * 1000 : value
}
