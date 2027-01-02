import { dayCompletion } from '../lib/planView.ts'
import type { YearPlan } from '../engine/index.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  plan: YearPlan
  state: AppState
}

function heatClass(value: number): string {
  if (value >= 0.85) return 'heat-4'
  if (value >= 0.6) return 'heat-3'
  if (value >= 0.3) return 'heat-2'
  if (value > 0) return 'heat-1'
  return 'heat-0'
}

export function Year({ plan, state }: Props) {
  const weeks = Array.from({ length: 53 }, (_, index) => index + 1)

  return (
    <div className="stack">
      <header>
        <p className="eyebrow">Year</p>
        <h1>52-week calendar</h1>
        <p>Tap a day to open its plan. Color shows check-off completion.</p>
      </header>
      <section className="card">
        <div className="year-grid">
          {weeks.map((week) => (
            <div className="year-week" key={week}>
              <span className="week-label">W{week}</span>
              {plan.days
                .filter((day) => day.weekIndex === week)
                .map((day) => (
                  <a
                    key={day.date}
                    href={`#/day/${day.date}`}
                    className={`heat ${heatClass(dayCompletion(state, day))}`}
                    title={`${day.date} · ${day.phase.name}`}
                  >
                    {day.date.slice(8)}
                  </a>
                ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
