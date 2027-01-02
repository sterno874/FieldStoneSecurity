import { useCallback, useState } from 'react'
import { readJson, writeJson } from '../lib/storage.ts'

export function usePersistedState<T>(
  key: string,
  initial: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => readJson(key, initial))

  const setPersisted = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value
        writeJson(key, next)
        return next
      })
    },
    [key],
  )

  return [state, setPersisted]
}
