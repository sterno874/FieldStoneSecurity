import { useMemo, useState } from 'react'
import { computeTargets, LOCKED_FOOD_FILTERS, withProfileDefaults } from '../engine/index.ts'
import { clothingGoalCopy } from '../lib/planView.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function Onboarding({ state, setState }: Props) {
  const [age, setAge] = useState(state.profile.age || 30)
  const [weightLb, setWeightLb] = useState(state.profile.weightLb)
  const [targetWeightLb, setTargetWeightLb] = useState(state.profile.targetWeightLb)

  const preview = useMemo(
    () =>
      computeTargets(
        withProfileDefaults({
          ...state.profile,
          age,
          weightLb,
          targetWeightLb,
        }),
      ),
    [age, state.profile, targetWeightLb, weightLb],
  )

  function start() {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      profile: withProfileDefaults({
        ...prev.profile,
        age,
        weightLb,
        targetWeightLb,
        foodFilters: LOCKED_FOOD_FILTERS,
      }),
      weights: prev.weights.length
        ? prev.weights
        : [{ date: prev.profile.startDate, weightLb }],
    }))
    window.location.hash = '#/today'
  }

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Year One</p>
        <h1>Start the year</h1>
        <p>
          Age is needed for calorie math. Starting stats stay male, 5'10", with a
          default of 30 if you leave age as-is.
        </p>
      </header>

      <section className="card">
        <label className="field">
          Age
          <input
            type="number"
            min={18}
            max={80}
            value={age}
            onChange={(event) => setAge(Number(event.target.value) || 30)}
          />
        </label>
        <label className="field">
          Current weight (lb)
          <input
            type="number"
            min={100}
            value={weightLb}
            onChange={(event) => setWeightLb(Number(event.target.value) || 235)}
          />
        </label>
        <label className="field">
          12-month target weight (lb)
          <input
            type="number"
            min={100}
            value={targetWeightLb}
            onChange={(event) => setTargetWeightLb(Number(event.target.value) || 185)}
          />
        </label>
        <p className="muted">
          Target weight stays a secondary marker. The clothing goal does not assume a
          weight that equals a 34 inch waist.
        </p>
      </section>

      <section className="card">
        <h2>Clothes baseline and goal</h2>
        <p>{clothingGoalCopy(state.profile)}</p>
        <p className="muted">
          Starting waist is stored as the 38–40 inch range. If a single number is
          needed later, 39 is the midpoint of that range.
        </p>
      </section>

      <section className="card">
        <h2>Work schedule</h2>
        <p>
          Monday–Friday, usually home by 6. The gym is by work. Weekends default to
          home workouts. Work-from-home days are flexible: mark a specific date on
          Today or Day when it happens, and that date defaults to the home workout.
        </p>
      </section>

      <section className="card">
        <h2>Starting targets</h2>
        <p>
          {preview.calories} kcal · {preview.proteinG} g protein · {preview.waterOz} oz
          water
        </p>
        <p className="muted">
          Mifflin-St Jeor BMR {preview.bmr}, sedentary TDEE {preview.tdee}, then about a{' '}
          {preview.deficitKcal} kcal deficit.
        </p>
      </section>

      <section className="card">
        <h2>Locked food filters</h2>
        <p>These stay on for every meal, swap, grocery item, and eat-out order.</p>
        <ul>
          <li>No tomatoes, including salsa, sauce, and cherry tomatoes</li>
          <li>No beans, including black beans, pinto beans, and chickpeas</li>
          <li>No beets</li>
          <li>No mayonnaise or mayo dressings such as ranch or aioli</li>
          <li>Peppers stay rare. Jalapeño is allowed</li>
          <li>No cups of milk to drink</li>
          <li>Cucumber stays rare, and only with Asian-style food</li>
        </ul>
      </section>

      <button type="button" className="primary" onClick={start}>
        Save and open Today
      </button>
    </div>
  )
}
