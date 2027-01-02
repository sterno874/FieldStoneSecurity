import { describe, expect, it } from 'vitest'
import { generateYearPlan } from '../engine/generate.ts'
import {
  DEFAULT_APP_STATE,
  checkoffKey,
  withAppStateDefaults,
  type AppState,
} from '../state/appState.ts'
import { handleDayChat } from './dayChat.ts'
import {
  exerciseCheckItem,
  groceryCheckItem,
  isChecked,
  setWorkoutExercises,
  toggleCheckoff,
  workoutChecklistItems,
} from './checklists.ts'
import { groceryListsForWeek, selectedWorkoutSetting, shoppingListForDay } from './planView.ts'

function persist(state: AppState): AppState {
  return withAppStateDefaults(JSON.parse(JSON.stringify(state)) as AppState)
}

function itemNames(list: { items: { name: string }[] } | undefined): string[] {
  return list?.items.map((item) => item.name.toLowerCase()) ?? []
}

describe('shopping and exercise checklists', () => {
  const plan = generateYearPlan()
  const shoppingDate = '2027-01-02'
  const day = plan.days[0]!

  it('checks and unchecks a shopping item for that trip date', () => {
    const list = shoppingListForDay(plan, DEFAULT_APP_STATE, shoppingDate)
    const item = list?.items[0]
    expect(item).toBeTruthy()
    const name = item!.name
    const checked = toggleCheckoff(DEFAULT_APP_STATE, shoppingDate, groceryCheckItem(name))
    expect(isChecked(checked, shoppingDate, groceryCheckItem(name))).toBe(true)
    expect(checked.checkoffs[checkoffKey(shoppingDate, groceryCheckItem(name))]).toBe(true)

    const unchecked = toggleCheckoff(checked, shoppingDate, groceryCheckItem(name))
    expect(isChecked(unchecked, shoppingDate, groceryCheckItem(name))).toBe(false)
  })

  it('keeps a checked grocery item on the reactive shopping list', () => {
    const before = shoppingListForDay(plan, DEFAULT_APP_STATE, shoppingDate)
    const name = before!.items[0]!.name
    const checked = toggleCheckoff(DEFAULT_APP_STATE, shoppingDate, groceryCheckItem(name))
    const after = shoppingListForDay(plan, checked, shoppingDate)
    expect(itemNames(after)).toEqual(itemNames(before))
    expect(itemNames(after)).toContain(name.toLowerCase())
    expect(after?.items).toEqual(before?.items)
  })

  it('shows the same shopping checks on the day list and the week list', () => {
    const dayList = shoppingListForDay(plan, DEFAULT_APP_STATE, shoppingDate)
    const weekList = groceryListsForWeek(plan, 1, DEFAULT_APP_STATE).find(
      (list) => list.shoppingDate === shoppingDate,
    )
    expect(weekList?.shoppingDate).toBe(dayList?.shoppingDate)
    expect(weekList?.items.map((item) => item.name)).toEqual(dayList?.items.map((item) => item.name))

    const name = dayList!.items[0]!.name
    const checked = toggleCheckoff(DEFAULT_APP_STATE, shoppingDate, groceryCheckItem(name))
    expect(isChecked(checked, dayList!.shoppingDate, groceryCheckItem(name))).toBe(true)
    expect(isChecked(checked, weekList!.shoppingDate, groceryCheckItem(name))).toBe(true)
  })

  it('persists shopping checks across a saved-state reload', () => {
    const list = shoppingListForDay(plan, DEFAULT_APP_STATE, shoppingDate)
    const name = list!.items[0]!.name
    const checked = toggleCheckoff(DEFAULT_APP_STATE, shoppingDate, groceryCheckItem(name))
    const reloaded = persist(checked)
    expect(isChecked(reloaded, shoppingDate, groceryCheckItem(name))).toBe(true)

    const unchecked = persist(toggleCheckoff(reloaded, shoppingDate, groceryCheckItem(name)))
    expect(isChecked(unchecked, shoppingDate, groceryCheckItem(name))).toBe(false)
  })

  it('checks and unchecks each exercise and persists that date', () => {
    const setting = selectedWorkoutSetting(DEFAULT_APP_STATE, day.date)
    const workout = day.workout[setting]
    const move = workout.moves[0]!
    const item = exerciseCheckItem(setting, 'move', move.name)

    const checked = toggleCheckoff(DEFAULT_APP_STATE, day.date, item)
    expect(isChecked(checked, day.date, item)).toBe(true)

    const reloaded = persist(checked)
    expect(isChecked(reloaded, day.date, item)).toBe(true)

    const unchecked = persist(toggleCheckoff(reloaded, day.date, item))
    expect(isChecked(unchecked, day.date, item)).toBe(false)
  })

  it('keeps home and gym exercise checks separate', () => {
    const homeMove = day.workout.home.moves[0]!
    const gymMove = day.workout.gym.moves[0]!
    const homeItem = exerciseCheckItem('home', 'move', homeMove.name)
    const gymItem = exerciseCheckItem('gym', 'move', gymMove.name)
    const checkedHome = toggleCheckoff(DEFAULT_APP_STATE, day.date, homeItem)
    expect(isChecked(checkedHome, day.date, homeItem)).toBe(true)
    expect(isChecked(checkedHome, day.date, gymItem)).toBe(homeItem === gymItem)
  })

  it('marks workout exercises done or skipped from Today chat', () => {
    const setting = selectedWorkoutSetting(DEFAULT_APP_STATE, day.date)
    const items = workoutChecklistItems(setting, day.workout[setting])
    const logged = handleDayChat(DEFAULT_APP_STATE, day, 'I finished the workout.')
    for (const item of items) {
      expect(isChecked(logged.state, day.date, item)).toBe(true)
    }

    const skipped = handleDayChat(logged.state, day, 'I skipped the workout.')
    for (const item of items) {
      expect(isChecked(skipped.state, day.date, item)).toBe(false)
    }
  })

  it('does not treat a full workout check as deleting planned exercises', () => {
    const setting = selectedWorkoutSetting(DEFAULT_APP_STATE, day.date)
    const marked = setWorkoutExercises(
      DEFAULT_APP_STATE,
      day.date,
      setting,
      day.workout[setting],
      true,
    )
    expect(day.workout[setting].moves.length).toBeGreaterThan(0)
    expect(workoutChecklistItems(setting, day.workout[setting]).every((item) => isChecked(marked, day.date, item))).toBe(
      true,
    )
  })
})
