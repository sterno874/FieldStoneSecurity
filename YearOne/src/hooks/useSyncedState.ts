import { useCallback, useEffect, useRef, useState } from 'react'
import { readJson, writeJson } from '../lib/storage.ts'
import { withAppStateDefaults, type AppState } from '../state/appState.ts'

export type StorageStatus = {
  mode: 'database' | 'local-fallback'
  label: string
  ready: boolean
}

type RemotePayload = {
  state: AppState | null
  storage?: string
  published?: boolean
  localFallback?: boolean
  viewerLabel?: string
  simulatedViewer?: boolean
}

export function useSyncedState(
  key: string,
  initial: AppState,
): [AppState, (value: AppState | ((prev: AppState) => AppState)) => void, StorageStatus] {
  const [state, setState] = useState<AppState>(() => withAppStateDefaults(readJson(key, initial)))
  const [status, setStatus] = useState<StorageStatus>({
    mode: 'local-fallback',
    label: 'Checking the progress database…',
    ready: false,
  })
  const skipNextSave = useRef(false)
  const saveTimer = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const local = withAppStateDefaults(readJson(key, initial))
      try {
        const response = await fetch('/api/state')
        if (!response.ok) throw new Error('progress database unavailable')
        const payload = (await response.json()) as RemotePayload
        if (cancelled) return
        if (payload.state) {
          skipNextSave.current = true
          const remote = withAppStateDefaults(payload.state)
          setState(remote)
          writeJson(key, remote)
        } else if (local.onboarded || local.weights.length > 0) {
          await fetch('/api/state', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ state: local }),
          })
        }
        const published = Boolean(payload.published)
        setStatus({
          mode: published ? 'database' : 'local-fallback',
          label: published
            ? 'Progress is saved to your Year One database and can follow you across devices.'
            : 'Local fallback: the published database is not available yet. Progress is saved on this server for local use, and also kept in this browser.',
          ready: true,
        })
      } catch {
        if (cancelled) return
        setStatus({
          mode: 'local-fallback',
          label: 'Local fallback: the published database is not available yet. Progress is only in this browser until the app is published with its database.',
          ready: true,
        })
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [initial, key])

  const setSynced = useCallback(
    (value: AppState | ((prev: AppState) => AppState)) => {
      setState((prev) => {
        const next = withAppStateDefaults(typeof value === 'function' ? value(prev) : value)
        writeJson(key, next)
        if (skipNextSave.current) {
          skipNextSave.current = false
          return next
        }
        if (saveTimer.current) window.clearTimeout(saveTimer.current)
        saveTimer.current = window.setTimeout(() => {
          void fetch('/api/state', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ state: next }),
          }).catch(() => undefined)
        }, 250)
        return next
      })
    },
    [key],
  )

  return [state, setSynced, status]
}
