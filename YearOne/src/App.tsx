import { useEffect, useMemo, useState } from 'react'
import { Nav } from './components/Nav.tsx'
import { useSyncedState } from './hooks/useSyncedState.ts'
import { buildPlan } from './lib/planView.ts'
import { parseHash, type Route } from './lib/routes.ts'
import { Day } from './screens/Day.tsx'
import { Kit } from './screens/Kit.tsx'
import { Onboarding } from './screens/Onboarding.tsx'
import { Progress } from './screens/Progress.tsx'
import { Today } from './screens/Today.tsx'
import { Week } from './screens/Week.tsx'
import { Year } from './screens/Year.tsx'
import { APP_STORAGE_KEY, DEFAULT_APP_STATE } from './state/appState.ts'
import './App.css'

function useHashRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/today'
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return route
}

function App() {
  const [state, setState, storageStatus] = useSyncedState(APP_STORAGE_KEY, DEFAULT_APP_STATE)
  const route = useHashRoute()
  const plan = useMemo(
    () => buildPlan(state),
    [state.profile, state.weights],
  )

  useEffect(() => {
    if (!state.onboarded && route.name !== 'onboarding') {
      window.location.hash = '#/onboarding'
    }
  }, [route.name, state.onboarded])

  if (!state.onboarded || route.name === 'onboarding') {
    return (
      <div className="app">
        <p className={storageStatus.mode === 'database' ? 'storage-banner' : 'storage-banner fallback'}>
          {storageStatus.label}
        </p>
        <Onboarding state={state} setState={setState} />
      </div>
    )
  }

  return (
    <div className="app">
      <p className={storageStatus.mode === 'database' ? 'storage-banner' : 'storage-banner fallback'}>
        {storageStatus.label}
      </p>
      <Nav current={route.name} />
      {route.name === 'today' ? <Today plan={plan} state={state} setState={setState} /> : null}
      {route.name === 'year' ? <Year plan={plan} state={state} /> : null}
      {route.name === 'day' ? (
        <Day plan={plan} state={state} date={route.date} setState={setState} />
      ) : null}
      {route.name === 'week' ? <Week plan={plan} state={state} week={route.week} /> : null}
      {route.name === 'progress' ? (
        <Progress plan={plan} state={state} setState={setState} />
      ) : null}
      {route.name === 'kit' ? <Kit state={state} setState={setState} /> : null}
    </div>
  )
}

export default App
