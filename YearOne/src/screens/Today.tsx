import { DayPlanView } from '../components/DayPlanView.tsx'
import { SafetyBanner } from '../components/SafetyBanner.tsx'
import { TodayChat } from '../components/TodayChat.tsx'
import { dayByDate } from '../lib/planView.ts'
import { clampPlanDate, localIsoDate } from '../lib/routes.ts'
import type { YearPlan } from '../engine/index.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  plan: YearPlan
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function Today({ plan, state, setState }: Props) {
  const date = clampPlanDate(localIsoDate(), plan.startDate, plan.endDate)
  const day = dayByDate(plan, date) ?? plan.days[0]

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Today</p>
        <h1>Year One</h1>
      </header>
      <SafetyBanner />
      <TodayChat day={day} state={state} setState={setState} />
      <DayPlanView day={day} plan={plan} state={state} setState={setState} />
    </div>
  )
}
