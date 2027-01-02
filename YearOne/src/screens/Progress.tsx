import { useState } from 'react'
import { LineChart } from '../components/LineChart.tsx'
import { computeTargets, type YearPlan } from '../engine/index.ts'
import { clothingGoalCopy } from '../lib/planView.ts'
import {
  currentStreakDays,
  streakSeries,
  waistSeries,
  weekCompletionNow,
  weeklyCompletionSeries,
  weightSeries,
} from '../lib/progressSeries.ts'
import { clampPlanDate, localIsoDate } from '../lib/routes.ts'
import { latestWeightLb, type AppState } from '../state/appState.ts'

type Props = {
  plan: YearPlan
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

function latestWaist(state: AppState): { value: number; midpoint: boolean } {
  const logged = [...state.weights].reverse().find((entry) => entry.waistIn)
  if (logged?.waistIn) return { value: logged.waistIn, midpoint: false }
  const midpoint = (state.profile.currentWaistMinIn + state.profile.currentWaistMaxIn) / 2
  return { value: midpoint, midpoint: true }
}

export function Progress({ plan, state, setState }: Props) {
  const today = clampPlanDate(localIsoDate(), plan.startDate, plan.endDate)
  const [weightLb, setWeightLb] = useState(latestWeightLb(state))
  const [waistIn, setWaistIn] = useState('')
  const [pantsFit, setPantsFit] = useState(false)
  const [shirtsFit, setShirtsFit] = useState(false)
  const targets = computeTargets(state.profile, latestWeightLb(state))
  const weekly = weekCompletionNow(plan, state, today)
  const streak = currentStreakDays(plan, state, today)
  const waist = latestWaist(state)
  const latestFit = [...state.weights].reverse().find((entry) => entry.pantsFit != null || entry.shirtsFit != null)
  const weights = weightSeries(state)
  const waists = waistSeries(state)
  const weeks = weeklyCompletionSeries(plan, state, today)
  const recent = streakSeries(plan, state, today)

  function logWeight() {
    setState((prev) => ({
      ...prev,
      weights: [
        ...prev.weights.filter((entry) => entry.date !== today),
        {
          date: today,
          weightLb,
          waistIn: waistIn ? Number(waistIn) : undefined,
          pantsFit,
          shirtsFit,
        },
      ],
    }))
  }

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Progress</p>
        <h1>Weight, clothes, streak, week</h1>
      </header>

      <section className="card">
        <h2>Current vs goal</h2>
        <p>{clothingGoalCopy(state.profile)}</p>
        <dl className="meta three">
          <div>
            <dt>Waist now</dt>
            <dd>
              {waist.midpoint
                ? `${state.profile.currentWaistMinIn}–${state.profile.currentWaistMaxIn} in`
                : `${waist.value} in`}
            </dd>
          </div>
          <div>
            <dt>Waist goal</dt>
            <dd>{state.profile.goalWaistIn} in pants</dd>
          </div>
          <div>
            <dt>Shirts</dt>
            <dd>
              {state.profile.currentShirtSize} → {state.profile.goalShirtSize}
            </dd>
          </div>
        </dl>
        {waist.midpoint ? (
          <p className="muted">
            No waist measurement logged yet. Chart midpoint of the 38–40 range is {waist.value} in.
          </p>
        ) : (
          <p className="muted">Latest logged waist: {waist.value} in. Goal is {state.profile.goalWaistIn} in.</p>
        )}
        <p className="muted">
          Pants fit 34: {latestFit?.pantsFit ? 'yes' : 'not yet'} · Shirts fit M/L:{' '}
          {latestFit?.shirtsFit ? 'yes' : 'not yet'}
        </p>
      </section>

      <section className="card dashboard-grid">
        <LineChart title="Weight over time" points={weights} unit="lb" goal={state.profile.targetWeightLb} goalLabel="secondary marker" />
        <LineChart
          title="Waist over time"
          points={waists}
          unit="in"
          goal={state.profile.goalWaistIn}
          goalLabel="34 waist pants"
        />
        <LineChart title="Weekly completion" points={weeks} unit="%" />
        <LineChart title="Last 14 days completion" points={recent} unit="%" />
      </section>

      <section className="card">
        <dl className="meta three">
          <div>
            <dt>Latest weight</dt>
            <dd>{latestWeightLb(state)} lb</dd>
          </div>
          <div>
            <dt>Streak</dt>
            <dd>{streak} days</dd>
          </div>
          <div>
            <dt>This week</dt>
            <dd>{Math.round(weekly * 100)}%</dd>
          </div>
        </dl>
        <p className="muted">
          Recalculated targets: {targets.calories} kcal · {targets.proteinG} g protein ·{' '}
          {targets.waterOz} oz water. Goal weight {state.profile.targetWeightLb} lb is a
          secondary marker.
        </p>
        <p className="muted">Missed days do not reset the year. Waist is optional.</p>
      </section>

      <section className="card">
        <h2>Log today</h2>
        <label className="field">
          Weight (lb)
          <input
            type="number"
            value={weightLb}
            onChange={(event) => setWeightLb(Number(event.target.value))}
          />
        </label>
        <label className="field">
          Waist (in, optional)
          <input
            type="number"
            value={waistIn}
            onChange={(event) => setWaistIn(event.target.value)}
          />
        </label>
        <label className="check-inline">
          <input
            type="checkbox"
            checked={pantsFit}
            onChange={(event) => setPantsFit(event.target.checked)}
          />
          34 waist pants fit
        </label>
        <label className="check-inline">
          <input
            type="checkbox"
            checked={shirtsFit}
            onChange={(event) => setShirtsFit(event.target.checked)}
          />
          M/L shirts fit
        </label>
        <button type="button" className="primary" onClick={logWeight}>
          Save log
        </button>
      </section>

      <section className="card">
        <h2>Weight log</h2>
        {state.weights.length === 0 ? <p>No entries yet.</p> : null}
        <ul>
          {[...state.weights].reverse().map((entry) => (
            <li key={entry.date}>
              {entry.date}: {entry.weightLb} lb
              {entry.waistIn ? ` · waist ${entry.waistIn} in` : ''}
              {entry.pantsFit ? ' · 34 pants fit' : ''}
              {entry.shirtsFit ? ' · M/L shirts fit' : ''}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
