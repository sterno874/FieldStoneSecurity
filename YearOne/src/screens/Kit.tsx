import { clothingGoalCopy } from '../lib/planView.ts'
import type { AppState } from '../state/appState.ts'

const KIT_ITEMS = [
  { id: 'shoes', name: 'Walking or gym shoes', estimate: '$80–140' },
  { id: 'scale', name: 'Bathroom scale', estimate: '$25–40' },
  { id: 'tape', name: 'Waist measuring tape', estimate: '$8' },
  { id: 'bottle', name: 'Water bottle', estimate: '$15' },
  { id: 'protein', name: 'Eggs, chicken, milk, oats', estimate: 'Week-1 groceries' },
  { id: 'gym', name: 'Gym access by work', estimate: 'Local gym rate' },
  { id: 'meals', name: 'Eat-out meal budget', estimate: 'About $12–16 per swapped meal' },
  { id: 'clothes', name: '34 waist pants and M/L shirts as the end goal', estimate: 'Fit check, not a purchase yet' },
]

type Props = {
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function Kit({ state, setState }: Props) {
  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Kit</p>
        <h1>Starter spend list</h1>
        <p>Week 1 does not require a gym. Check items off as you get them.</p>
      </header>
      <section className="card">
        <h2>Clothes goal</h2>
        <p>{clothingGoalCopy(state.profile)}</p>
      </section>
      <section className="card">
        <h2>Work-from-home days</h2>
        <p>
          WFH days are flexible, not two locked weekdays. On Today or Day, mark a
          date as WFH when it happens. That date defaults to the home workout.
          Weekday office days still default to the gym by work.
        </p>
      </section>
      <section className="card">
        <ul className="checks">
          {KIT_ITEMS.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(state.kitChecked[item.id])}
                  onChange={() =>
                    setState((prev) => ({
                      ...prev,
                      kitChecked: { ...prev.kitChecked, [item.id]: !prev.kitChecked[item.id] },
                    }))
                  }
                />
                <span>
                  {item.name}
                  <span className="muted"> · {item.estimate}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
