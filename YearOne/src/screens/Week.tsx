import { GroceryListCard } from '../components/GroceryListCard.tsx'
import { type YearPlan } from '../engine/index.ts'
import {
  estimatedEatOutSpend,
  groceryListsForWeek,
  weekDays,
} from '../lib/planView.ts'
import { clampPlanDate, localIsoDate } from '../lib/routes.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  plan: YearPlan
  state: AppState
  week?: number
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function Week({ plan, state, week, setState }: Props) {
  const today = clampPlanDate(localIsoDate(), plan.startDate, plan.endDate)
  const currentWeek = plan.days.find((day) => day.date === today)?.weekIndex ?? 1
  const weekIndex = Math.min(53, Math.max(1, week ?? currentWeek))
  const days = weekDays(plan, weekIndex)
  const lists = groceryListsForWeek(plan, weekIndex, state)
  const spend = estimatedEatOutSpend(state, days)
  const prev = weekIndex > 1 ? weekIndex - 1 : null
  const next = weekIndex < 53 ? weekIndex + 1 : null

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Week</p>
        <h1>Week {weekIndex} grocery</h1>
        <p>
          {days[0]?.date} through {days[days.length - 1]?.date}. Weekend shops and the
          Wednesday top-up each cover the next 2-4 days. Lists follow selected or
          recorded meals and the locked food filters.
        </p>
        <p className="week-nav">
          {prev ? <a href={`#/week/${prev}`}>Previous week</a> : <span>Previous week</span>}
          {next ? <a href={`#/week/${next}`}>Next week</a> : <span>Next week</span>}
        </p>
      </header>

      <section className="card">
        <h2>Estimated eat-out spend</h2>
        <p>
          ${spend} for this week, based on the meal swaps currently selected. Cook
          meals count as $0 eat-out.
        </p>
      </section>

      <section className="card">
        <h2>Shopping days this week</h2>
        <ul>
          {days
            .filter((day) => day.shoppingDay)
            .map((day) => (
              <li key={day.date}>
                <a href={`#/day/${day.date}`}>
                  {day.weekday} {day.date}
                </a>
              </li>
            ))}
        </ul>
        {days.every((day) => !day.shoppingDay) ? (
          <p>No shopping day falls inside this calendar week. Nearby lists are below.</p>
        ) : null}
      </section>

      {lists.map((list) => (
        <GroceryListCard
          key={`${list.shoppingDate}-${list.coversThrough}`}
          list={list}
          state={state}
          setState={setState}
        />
      ))}
    </div>
  )
}
