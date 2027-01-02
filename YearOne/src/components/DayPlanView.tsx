import {
  MEAL_SOURCES,
  placeById,
  type DayPlan,
  type MealSlot,
  type MealSource,
  type YearPlan,
} from '../engine/index.ts'
import {
  MEAL_SOURCE_LABELS,
  allowedSwap,
  eatenMealSource,
  loggedMealSource,
  mealAmountsFor,
  selectedDayMacros,
  selectedMealSource,
  selectedWorkoutSetting,
  shoppingListForDay,
  clothingGoalCopy,
  workoutScheduleNote,
} from '../lib/planView.ts'
import {
  adjustedIngredients,
  isAdjustableIngredient,
  macrosForAmounts,
  plannedQuantity,
} from '../lib/mealLog.ts'
import { formatWaterGoal } from '../lib/water.ts'
import {
  exerciseCheckItem,
  isChecked,
  toggleCheckoff,
} from '../lib/checklists.ts'
import { GroceryListCard } from './GroceryListCard.tsx'
import { checkoffKey, mealSwapKey, type AppState, type WorkoutSetting } from '../state/appState.ts'

type Props = {
  day: DayPlan
  plan: YearPlan
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

export function DayPlanView({ day, plan, state, setState }: Props) {
  const workoutSetting = selectedWorkoutSetting(state, day.date)
  const workout = day.workout[workoutSetting]
  const dayMacros = selectedDayMacros(day, state)
  const shoppingList = day.shoppingDay ? shoppingListForDay(plan, state, day.date) : undefined
  const water = state.waterOz[day.date] ?? 0
  const sleep = state.sleepHours[day.date] ?? 0
  const note = state.notes[day.date] ?? ''

  function toggle(item: string) {
    setState((prev) => toggleCheckoff(prev, day.date, item))
  }

  function swapMeal(slot: MealSlot, source: MealSource) {
    if (!allowedSwap(day, slot, source)) return
    setState((prev) => ({
      ...prev,
      mealSwaps: { ...prev.mealSwaps, [mealSwapKey(day.date, slot)]: source },
    }))
  }

  function recordEatenMeal(slot: MealSlot, source: MealSource) {
    if (!allowedSwap(day, slot, source)) return
    setState((prev) => ({
      ...prev,
      eatenMeals: { ...prev.eatenMeals, [mealSwapKey(day.date, slot)]: source },
    }))
  }

  function setMealAmount(slot: MealSlot, ingredientName: string, quantity: number) {
    const key = mealSwapKey(day.date, slot)
    setState((prev) => ({
      ...prev,
      mealAmounts: {
        ...prev.mealAmounts,
        [key]: { ...prev.mealAmounts[key], [ingredientName]: quantity },
      },
    }))
  }

  function swapWorkout(setting: WorkoutSetting) {
    setState((prev) => ({
      ...prev,
      workoutSetting: { ...prev.workoutSetting, [day.date]: setting },
    }))
  }

  function toggleWfh() {
    setState((prev) => {
      const nextMarked = !prev.wfhDates[day.date]
      const workoutSetting = { ...prev.workoutSetting }
      delete workoutSetting[day.date]
      return {
        ...prev,
        wfhDates: { ...prev.wfhDates, [day.date]: nextMarked },
        workoutSetting,
      }
    })
  }

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">
          Day {day.dayIndex} · {day.weekday} · Week {day.weekIndex}
        </p>
        <h2>
          {day.date} · {day.phase.name}
        </h2>
        <p>{day.phase.summary}</p>
        <p>{clothingGoalCopy(state.profile)}</p>
        <dl className="meta three">
          <div>
            <dt>Calories</dt>
            <dd>{day.targets.calories}</dd>
          </div>
          <div>
            <dt>Protein</dt>
            <dd>{day.targets.proteinG} g</dd>
          </div>
          <div>
            <dt>Water</dt>
            <dd>{formatWaterGoal(day.targets.waterOz)}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>Daily macros</h2>
        <p className="muted">
          Estimates from recorded meals when logged, otherwise the planned swaps. Cook amounts can
          change the estimate.
        </p>
        <dl className="meta four">
          <div>
            <dt>Calories</dt>
            <dd>
              {dayMacros.calories} / {day.targets.calories} kcal
            </dd>
          </div>
          <div>
            <dt>Protein</dt>
            <dd>
              {dayMacros.proteinG} / {day.targets.proteinG} g
            </dd>
          </div>
          <div>
            <dt>Carbs</dt>
            <dd>{dayMacros.carbsG} g</dd>
          </div>
          <div>
            <dt>Fat</dt>
            <dd>{dayMacros.fatG} g</dd>
          </div>
        </dl>
      </section>

      {shoppingList ? (
        <>
          <section className="card">
            <h2>Shopping day</h2>
            <p>
              This is a planned shopping day. Buy the groceries below for meals from{' '}
              {shoppingList.shoppingDate} through {shoppingList.coversThrough}.
            </p>
          </section>
          <GroceryListCard list={shoppingList} state={state} setState={setState} />
        </>
      ) : null}

      <section className="card">
        <h2>Checklist</h2>
        <ul className="checks">
          {day.checklist.map((item) => {
            const key = checkoffKey(day.date, `check:${item}`)
            const label =
              item === day.workout.home.title || item === day.workout.gym.title
                ? workout.title
                : item
            return (
              <li key={item}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(state.checkoffs[key])}
                    onChange={() => toggle(`check:${item}`)}
                  />
                  {label}
                </label>
              </li>
            )
          })}
        </ul>
      </section>

      {day.meals.map((meal) => {
        const source = selectedMealSource(state, day.date, meal.slot, meal.defaultSource)
        const option = meal.options[source]
        const eaten = eatenMealSource(state, day.date, meal.slot)
        const loggedSource = loggedMealSource(state, day.date, meal.slot, meal.defaultSource)
        const loggedOption = meal.options[loggedSource]
        const amounts = mealAmountsFor(state, day.date, meal.slot)
        const displayMacros = macrosForAmounts(
          loggedSource === source ? option : loggedOption,
          loggedSource === 'cook' ? amounts : undefined,
        )
        const cookOption = meal.options.cook
        const cookAmounts = amounts
        const place = placeById(option.placeId)
        const mealKey = checkoffKey(day.date, `meal:${meal.slot}`)
        return (
          <section className="card" key={meal.slot}>
            <div className="row-between">
              <h2>
                {SLOT_LABELS[meal.slot]}
                {meal.flexible ? ' · flexible' : ''}
              </h2>
              <label className="check-inline">
                <input
                  type="checkbox"
                  checked={Boolean(state.checkoffs[mealKey])}
                  onChange={() => toggle(`meal:${meal.slot}`)}
                />
                Done
              </label>
            </div>
            <p className="muted">Planned swap</p>
            <div className="swap-row" role="group" aria-label={`${SLOT_LABELS[meal.slot]} swap`}>
              {MEAL_SOURCES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === source ? 'chip active' : 'chip'}
                  onClick={() => swapMeal(meal.slot, item)}
                >
                  {MEAL_SOURCE_LABELS[item]}
                </button>
              ))}
            </div>
            <h3>{option.name}</h3>
            <p>{option.description}</p>
            <p className="muted">
              {place.name}
              {place.address ? ` · ${place.address}` : ''}
            </p>
            <p className="muted">
              Estimate: {displayMacros.calories} kcal · {displayMacros.proteinG} g protein ·{' '}
              {displayMacros.carbsG} g carbs · {displayMacros.fatG} g fat
              {option.cookMinutes ? ` · ${option.cookMinutes} min` : ''}
            </p>
            {eaten ? (
              <p className="muted">
                Logged meal: {meal.options[eaten].name} ({MEAL_SOURCE_LABELS[eaten]})
              </p>
            ) : (
              <p className="muted">No meal logged yet. Daily totals still use the planned swap.</p>
            )}
            <p className="muted">What I ate</p>
            <div className="swap-row" role="group" aria-label={`${SLOT_LABELS[meal.slot]} eaten meal`}>
              {MEAL_SOURCES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === eaten ? 'chip active' : 'chip'}
                  onClick={() => recordEatenMeal(meal.slot, item)}
                >
                  {MEAL_SOURCE_LABELS[item]}
                </button>
              ))}
            </div>
            {source === 'cook' ? (
              <div className="cook-instructions">
                <h4>Cooking instructions</h4>
                {option.cookMinutes ? <p className="muted">Time: {option.cookMinutes} min</p> : null}
                <p className="cook-label">Ingredients</p>
                <ul className="ingredient-list">
                  {adjustedIngredients(cookOption, cookAmounts).map((item) => (
                    <li key={item.name}>
                      {item.amount} {item.name}
                    </li>
                  ))}
                </ul>
                {cookOption.ingredients.some(isAdjustableIngredient) ? (
                  <div className="amount-grid">
                    <p className="cook-label">Adjust amounts</p>
                    {cookOption.ingredients.filter(isAdjustableIngredient).map((ingredient) => {
                      const value = cookAmounts?.[ingredient.name] ?? plannedQuantity(ingredient)
                      const unit = ingredient.name === 'chicken breast' ? 'oz' : ''
                      return (
                        <label className="field" key={ingredient.name}>
                          {ingredient.name}
                          {unit ? ` (${unit})` : ''}
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={value}
                            onChange={(event) =>
                              setMealAmount(meal.slot, ingredient.name, Number(event.target.value) || 0)
                            }
                          />
                        </label>
                      )
                    })}
                  </div>
                ) : null}
                {option.recipeSteps?.length ? (
                  <>
                    <p className="cook-label">Steps</p>
                    <ol>
                      {option.recipeSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </>
                ) : null}
              </div>
            ) : loggedSource === 'cook' ? (
              <div className="amount-grid">
                {cookOption.ingredients.filter(isAdjustableIngredient).map((ingredient) => {
                  const value = cookAmounts?.[ingredient.name] ?? plannedQuantity(ingredient)
                  const unit = ingredient.name === 'chicken breast' ? 'oz' : ''
                  return (
                    <label className="field" key={ingredient.name}>
                      {ingredient.name}
                      {unit ? ` (${unit})` : ''}
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={value}
                        onChange={(event) =>
                          setMealAmount(meal.slot, ingredient.name, Number(event.target.value) || 0)
                        }
                      />
                    </label>
                  )
                })}
                <p className="muted">
                  Using{' '}
                  {adjustedIngredients(cookOption, cookAmounts)
                    .map((item) => `${item.amount} ${item.name}`)
                    .join(', ')}
                </p>
              </div>
            ) : null}
            {option.orderScript ? <p className="script">{option.orderScript}</p> : null}
            {source !== 'cook' && option.recipeSteps ? (
              <ol>
                {option.recipeSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : null}
            {option.optionalAddOns ? (
              <p className="muted">
                Optional add-ons:{' '}
                {option.optionalAddOns
                  .map((addOn) => `${addOn.name} (+${addOn.calories} kcal)`)
                  .join(', ')}
              </p>
            ) : null}
          </section>
        )
      })}

      <section className="card">
        <div className="row-between">
          <h2>Workout</h2>
          <label className="check-inline">
            <input
              type="checkbox"
              checked={Boolean(state.checkoffs[checkoffKey(day.date, 'workout')])}
              onChange={() => toggle('workout')}
            />
            Done
          </label>
        </div>
        <div className="swap-row">
          <button
            type="button"
            className={workoutSetting === 'home' ? 'chip active' : 'chip'}
            onClick={() => swapWorkout('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={workoutSetting === 'gym' ? 'chip active' : 'chip'}
            onClick={() => swapWorkout('gym')}
          >
            Gym
          </button>
        </div>
        <h3>{workout.title}</h3>
        <p>{workout.intent}</p>
        <p className="muted">{workoutScheduleNote(state, day.date)}</p>
        <p className="muted">{workout.durationMin} min</p>
        <p className="muted">Check each warm-up, exercise, and cool-down as you finish it.</p>
        <p className="cook-label">Warm-up</p>
        <ul className="checks">
          {workout.warmup.map((item) => {
            const key = exerciseCheckItem(workoutSetting, 'warmup', item)
            const checked = isChecked(state, day.date, key)
            return (
              <li key={key} className={checked ? 'checked' : undefined}>
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggle(key)} />
                  {item}
                </label>
              </li>
            )
          })}
        </ul>
        <p className="cook-label">Exercises</p>
        <ul className="checks">
          {workout.moves.map((move) => {
            const key = exerciseCheckItem(workoutSetting, 'move', move.name)
            const checked = isChecked(state, day.date, key)
            return (
              <li key={key} className={checked ? 'checked' : undefined}>
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggle(key)} />
                  <span>
                    <strong>{move.name}.</strong> {move.detail}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
        <p className="cook-label">Cool-down</p>
        <ul className="checks">
          {workout.cooldown.map((item) => {
            const key = exerciseCheckItem(workoutSetting, 'cooldown', item)
            const checked = isChecked(state, day.date, key)
            return (
              <li key={key} className={checked ? 'checked' : undefined}>
                <label>
                  <input type="checkbox" checked={checked} onChange={() => toggle(key)} />
                  {item}
                </label>
              </li>
            )
          })}
        </ul>
        {workout.notes.map((item) => (
          <p className="muted" key={item}>
            {item}
          </p>
        ))}
        <label className="check-inline">
          <input
            type="checkbox"
            checked={Boolean(state.wfhDates[day.date])}
            onChange={toggleWfh}
          />
          Working from home this date
        </label>
        <p className="muted">
          WFH days are flexible. Mark this date when it happens. The home workout
          becomes the default, and Home/Gym can still override it.
        </p>
      </section>

      <section className="card">
        <h2>Water, sleep, notes</h2>
        <p className="muted">Water goal: {formatWaterGoal(day.targets.waterOz)}. Logging stays in ounces.</p>
        <label className="field">
          Water today (oz)
          <input
            type="number"
            min={0}
            value={water}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                waterOz: { ...prev.waterOz, [day.date]: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="check-inline">
          <input
            type="checkbox"
            checked={Boolean(state.checkoffs[checkoffKey(day.date, 'water')])}
            onChange={() => toggle('water')}
          />
          Hit the water goal, guided by thirst
        </label>
        <label className="field">
          Sleep last night (hours)
          <input
            type="number"
            min={0}
            step={0.5}
            value={sleep}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                sleepHours: { ...prev.sleepHours, [day.date]: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="check-inline">
          <input
            type="checkbox"
            checked={Boolean(state.checkoffs[checkoffKey(day.date, 'sleep')])}
            onChange={() => toggle('sleep')}
          />
          Sleep 7+ hours
        </label>
        <label className="field">
          Notes
          <textarea
            rows={3}
            value={note}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                notes: { ...prev.notes, [day.date]: event.target.value },
              }))
            }
          />
        </label>
      </section>

      <section className="card">
        <h2>Notes for today</h2>
        {day.notes.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </section>
    </div>
  )
}
