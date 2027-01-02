import { requireIdentity } from '../../cursor/identity.ts'
import { loadProgressDays, loadViewerState, progressStorageLabel, saveViewerState } from './progressStore.ts'
import type { AppState } from '../state/appState.ts'

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { 'cache-control': 'private, no-store' },
  })
}

function ownerKey(identity: { sub: string; stage?: string }): string {
  return identity.stage === 'preview' ? `preview:${identity.sub}` : identity.sub
}

export async function handleApi(request: Request): Promise<Response> {
  const url = new URL(request.url)
  if (url.pathname === '/api/health' && request.method === 'GET') {
    const storage = progressStorageLabel()
    return json({
      ok: true,
      storage: storage.mode,
      published: storage.published,
    })
  }

  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity
  const owner = ownerKey(identity)
  const storage = progressStorageLabel()

  if (url.pathname === '/api/state' && request.method === 'GET') {
    const state = await loadViewerState(owner)
    const days = await loadProgressDays(owner)
    return json({
      state,
      days,
      storage: storage.mode,
      published: storage.published,
      localFallback: !storage.published,
      viewerLabel: identity.kind === 'key' ? identity.name : identity.name || 'Signed-in viewer',
      simulatedViewer: identity.simulated,
    })
  }

  if (url.pathname === '/api/state' && request.method === 'PUT') {
    const body = (await request.json().catch(() => null)) as { state?: Partial<AppState> } | null
    if (!body?.state || typeof body.state !== 'object') {
      return json({ error: 'state is required' }, 400)
    }
    const encoded = JSON.stringify(body.state)
    if (encoded.length > 1_500_000) {
      return json({ error: 'state is too large' }, 413)
    }
    const state = await saveViewerState(owner, body.state)
    const days = await loadProgressDays(owner)
    return json({
      state,
      days,
      storage: storage.mode,
      published: storage.published,
      localFallback: !storage.published,
    })
  }

  if (url.pathname === '/api/progress' && request.method === 'GET') {
    const days = await loadProgressDays(owner)
    return json({ days })
  }

  return json({ error: 'not found' }, 404)
}
