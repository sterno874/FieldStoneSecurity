const PREFIX = 'year-one:'

export function storageKey(key: string): string {
  return `${PREFIX}${key}`
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(storageKey(key))
    if (raw == null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(storageKey(key))
  } catch {
    // Ignore quota or private-mode failures.
  }
}

export function isStorageAvailable(): boolean {
  const probe = storageKey('__probe__')
  try {
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}
