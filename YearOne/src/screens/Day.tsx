import { DayPlanView } from '../components/DayPlanView.tsx'
import { SafetyBanner } from '../components/SafetyBanner.tsx'
import { dayByDate } from '../lib/planView.ts'
import type { YearPlan } from '../engine/index.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  plan: YearPlan
  state: AppState
  date: string
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function Day({ plan, state, date, setState }: Props) {
  const day = dayByDate(plan, date)

  if (!day) {
    return (
      <section className="card">
        <h1>Day not in this plan</h1>
        <p>
          <a href="#/year">Back to the year calendar</a>
        </p>
      </section>
    )
  }

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Day</p>
        <h1>{day.weekday}</h1>
        <p>
          <a href="#/year">Year calendar</a>
        </p>
      </header>
      <SafetyBanner />
      <DayPlanView day={day} plan={plan} state={state} setState={setState} />
    </div>
  )
}
