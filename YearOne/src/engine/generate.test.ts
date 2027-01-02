import { describe, expect, it } from 'vitest'
import { generateYearPlan } from './generate.ts'
import { daysCoveredByList } from './grocery.ts'
import { MEAL_SLOTS, MEAL_SOURCES } from './meals.ts'
import type { MealOption, MealSource } from './types.ts'

const EAT_OUT_SOURCES: MealSource[] = ['chipotle', 'sweetgreen', 'dig', 'smoothie', 'easy-out']

const FORBIDDEN_FOOD =
  /\btomato(?:es)?\b|\bbe(?:a|á)ns?\b|\bchickpeas?\b|\bhummus\b|\bbeets?\b|\bmayo(?:nnaise)?\b|\branch\b|\baioli\b|\bbell peppers?\b/i

function plannedFoodText(meal: MealOption): string {
  return [meal.name, ...meal.ingredients.map((item) => item.name)].join(' | ')
}

function dailyTotals(day: ReturnType<typeof generateYearPlan>['days'][number], source: MealSource) {
  return day.meals.reduce(
    (totals, meal) => ({
      calories: totals.calories + meal.options[source].macros.calories,
      proteinG: totals.proteinG + meal.options[source].macros.proteinG,
    }),
    { calories: 0, proteinG: 0 },
  )
}

describe('year plan generator', () => {
  const plan = generateYearPlan()

  it('defaults to age 30 and keeps the starting calorie band', () => {
    expect(plan.profile.age).toBe(30)
    expect(plan.days[0]?.targets.calories).toBe(2000)
    expect(plan.days[0]?.targets.proteinG).toBe(188)
    expect(plan.days[0]?.targets.waterOz).toBe(118)
    expect(plan.days[0]?.targets.bmr).toBe(2032)
    expect(plan.profile.currentWaistMinIn).toBe(38)
    expect(plan.profile.currentWaistMaxIn).toBe(40)
    expect(plan.profile.currentShirtSize).toBe('L/XL')
    expect(plan.profile.goalWaistIn).toBe(34)
    expect(plan.profile.goalShirtSize).toBe('M/L')
    expect(plan.profile.targetWeightLb).toBe(185)
  })

  it('returns 365 days starting 2027-01-02 and ending 2028-01-01', () => {
    expect(plan.days).toHaveLength(365)
    expect(plan.startDate).toBe('2027-01-02')
    expect(plan.endDate).toBe('2028-01-01')
    expect(plan.days[0]?.date).toBe('2027-01-02')
    expect(plan.days[364]?.date).toBe('2028-01-01')
  })

  it('keeps week 1 workouts short', () => {
    for (const day of plan.days.slice(0, 7)) {
      expect(day.workout.home.durationMin).toBeLessThanOrEqual(30)
      expect(day.workout.gym.durationMin).toBeLessThanOrEqual(30)
      expect(day.workout.home.durationMin).toBeGreaterThanOrEqual(15)
    }
  })

  it('gives every meal slot cook and eat-out options', () => {
    for (const day of plan.days) {
      expect(day.meals.map((meal) => meal.slot)).toEqual(MEAL_SLOTS)
      for (const meal of day.meals) {
        expect(meal.options.cook).toBeTruthy()
        for (const source of EAT_OUT_SOURCES) {
          expect(meal.options[source], `${day.date} ${meal.slot} ${source}`).toBeTruthy()
        }
        for (const source of MEAL_SOURCES) {
          expect(meal.options[source].slot).toBe(meal.slot)
          expect(meal.options[source].source).toBe(source)
        }
      }
    }
  })

  it('keeps workouts knee-friendly with glute and hamstring work', () => {
    const highImpact = /\bjump(?:ing)?\b|\bhop(?:ping)?\b|\bburpee|\bbox jump|\bjog(?:ging)?\b|\brun(?:ning)?\b/i
    for (const day of plan.days) {
      for (const version of [day.workout.home, day.workout.gym]) {
        const text = [version.title, version.intent, ...version.moves.map((move) => `${move.name} ${move.detail}`), ...version.notes].join(' ')
        expect(text).not.toMatch(highImpact)
        expect(text).toMatch(/gym is by work|home by 6|Weekend|knee/i)
      }
    }
    const strengthDays = plan.days.filter((day) => day.workout.kind === 'strength')
    expect(strengthDays.length).toBeGreaterThan(0)
    for (const day of strengthDays) {
      const homeMoves = day.workout.home.moves.map((move) => move.name).join(' ')
      const gymMoves = day.workout.gym.moves.map((move) => move.name).join(' ')
      expect(homeMoves).toMatch(/bridge|hinge|sit-to-stand|step-back|squat/i)
      expect(gymMoves).toMatch(/bridge|thrust|deadlift|sit-to-stand|step-back|squat/i)
    }
  })

  it('gives every workout a home version and a gym version', () => {
    for (const day of plan.days) {
      expect(day.workout.home.setting).toBe('home')
      expect(day.workout.gym.setting).toBe('gym')
      expect(day.workout.home.title.length).toBeGreaterThan(0)
      expect(day.workout.gym.title.length).toBeGreaterThan(0)
      expect(day.workout.home.moves.length).toBeGreaterThan(0)
      expect(day.workout.gym.moves.length).toBeGreaterThan(0)
    }
  })

  it('keeps default cook-day calories and protein near target', () => {
    for (const day of plan.days) {
      const totals = dailyTotals(day, 'cook')
      expect(Math.abs(totals.calories - day.targets.calories)).toBeLessThanOrEqual(250)
      expect(totals.proteinG).toBeGreaterThanOrEqual(day.targets.proteinG - 20)
      expect(totals.proteinG).toBeLessThanOrEqual(day.targets.proteinG + 25)
    }
  })

  it('keeps planned meals and grocery items free of forbidden foods', () => {
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const source of MEAL_SOURCES) {
          expect(plannedFoodText(meal.options[source])).not.toMatch(FORBIDDEN_FOOD)
        }
      }
    }

    for (const list of plan.groceryLists) {
      for (const item of list.items) {
        expect(item.name).not.toMatch(FORBIDDEN_FOOD)
      }
    }
  })

  it('creates shopping days and grocery lists for cooked meals', () => {
    const shoppingDays = plan.days.filter((day) => day.shoppingDay)
    expect(shoppingDays.length).toBeGreaterThan(0)
    expect(plan.days[0]?.shoppingDay).toBe(true)
    expect(plan.groceryLists.length).toBe(shoppingDays.length)

    for (const list of plan.groceryLists) {
      expect(list.items.length).toBeGreaterThan(0)
      expect(list.stores.length).toBeGreaterThan(0)
      expect(list.shoppingDate <= list.coversThrough).toBe(true)
    }

    const groceryNames = new Set(
      plan.groceryLists.flatMap((list) => list.items.map((item) => item.name.toLowerCase())),
    )
    expect(groceryNames.has('eggs') || groceryNames.has('chicken breast')).toBe(true)
  })

  it('shops on weekends plus a midweek top-up, covering 2-4 days each trip', () => {
    const shoppingDays = plan.days.filter((day) => day.shoppingDay)
    expect(plan.days[0]?.date).toBe('2027-01-02')
    expect(plan.days[0]?.shoppingDay).toBe(true)
    expect(plan.days[1]?.shoppingDay).toBe(false)

    for (let i = 1; i < shoppingDays.length; i += 1) {
      expect(shoppingDays[i]!.dayIndex - shoppingDays[i - 1]!.dayIndex).toBeGreaterThan(1)
    }

    for (const day of shoppingDays) {
      expect(['Saturday', 'Wednesday']).toContain(day.weekday)
    }

    const firstList = plan.groceryLists[0]
    expect(firstList?.shoppingDate).toBe('2027-01-02')
    expect(firstList?.coversThrough).toBe('2027-01-05')
    expect(daysCoveredByList(firstList!)).toBe(4)

    for (const list of plan.groceryLists) {
      const covered = daysCoveredByList(list)
      expect(covered).toBeGreaterThanOrEqual(2)
      expect(covered).toBeLessThanOrEqual(4)
    }

    const saturdayShops = shoppingDays.filter((day) => day.weekday === 'Saturday')
    expect(saturdayShops.length).toBeGreaterThan(40)
  })

  it('uses the locked Chipotle build, Chicken Caesar, and skips rejected groceries', () => {
    for (const day of plan.days) {
      for (const meal of day.meals) {
        const chipotle = meal.options.chipotle
        expect(chipotle.orderScript).toMatch(/885 Manhattan Ave/)
        expect(chipotle.orderScript).toMatch(/brown rice/)
        expect(chipotle.orderScript).toMatch(/Tabasco Chipotle sauce/)
        expect(chipotle.ingredients.map((item) => item.name).join(' ')).toMatch(/brown rice/)
        expect(chipotle.ingredients.map((item) => item.name).join(' ')).not.toMatch(
          /corn salsa|jalapeño|beans|fajita/i,
        )
        expect(chipotle.macros.estimated).toBe(true)

        const sweetgreen = meal.options.sweetgreen
        expect(sweetgreen.name).toMatch(/Chicken Caesar salad/)
        expect(sweetgreen.orderScript).toMatch(/723 Manhattan Ave/)
        expect(sweetgreen.orderScript).toMatch(/Chicken Caesar salad/)
        expect(sweetgreen.name).not.toMatch(/Harvest Bowl|custom chicken bowl/i)
        expect(sweetgreen.macros.estimated).toBe(true)

        const dig = meal.options.dig
        expect(dig.orderScript).toMatch(/166 N 4th St/)
        expect(dig.orderScript).toMatch(/herb roasted chicken/)
        expect(dig.orderScript).toMatch(/brown rice/)
        expect(dig.orderScript).toMatch(/charred broccoli/)
        expect(dig.orderScript).toMatch(/sheet-tray carrots/)
        expect(dig.orderScript).toMatch(/Skip garlic aioli, chickpea salad, beets, Caesar, tomato, and beans/)
        expect(dig.macros.estimated).toBe(true)
      }
    }

    const groceryNames = plan.groceryLists.flatMap((list) => list.items.map((item) => item.name.toLowerCase()))
    for (const name of groceryNames) {
      expect(name).not.toMatch(/greek yogurt|yogurt|tuna|zucchini|squash/)
    }

    const plannedCopy = plan.days.flatMap((day) =>
      day.meals.flatMap((meal) =>
        MEAL_SOURCES.flatMap((source) => {
          const option = meal.options[source]
          return [option.name, option.description, option.orderScript ?? '', ...(option.recipeSteps ?? [])]
        }),
      ),
    )
    for (const text of plannedCopy) {
      expect(text).not.toMatch(/greek yogurt|\btuna\b|zucchini|squash/i)
    }
  })

  it('uses the marinated rack of lamb for dinner on 2027-01-02 only', () => {
    const day1 = plan.days[0]
    expect(day1?.date).toBe('2027-01-02')
    const dinner = day1?.meals.find((meal) => meal.slot === 'dinner')
    expect(dinner?.defaultSource).toBe('cook')
    expect(dinner?.options.cook.id).toBe('cook-dn-lamb-rack')
    expect(dinner?.options.cook.name).toMatch(/rack of lamb/i)
    const lambCopy = [
      dinner?.options.cook.name,
      dinner?.options.cook.description,
      ...(dinner?.options.cook.recipeSteps ?? []),
      ...(dinner?.options.cook.ingredients.map((item) => item.name) ?? []),
    ].join(' ')
    expect(lambCopy).toMatch(/olive oil/)
    expect(lambCopy).toMatch(/lemon/)
    expect(lambCopy).toMatch(/thyme/)
    expect(lambCopy).toMatch(/garlic/)
    expect(lambCopy).toMatch(/rosemary/)
    expect(lambCopy).toMatch(/potatoes/)
    expect(lambCopy).toMatch(/broccoli/)
    expect(dinner?.options.cook.cookMinutes).toBe(35)
    expect(dinner?.options.cook.recipeSteps?.length).toBeGreaterThanOrEqual(5)
    expect(dinner?.options.cook.ingredients.every((item) => item.amount.trim().length > 0)).toBe(true)
    expect(day1?.notes.join(' ')).toMatch(/olive oil, lemon, thyme, garlic, and rosemary/)

    expect(day1?.meals.find((meal) => meal.slot === 'breakfast')?.options.cook.name).toBe(
      'Spinach scramble and toast',
    )
    expect(day1?.meals.find((meal) => meal.slot === 'lunch')?.options.cook.name).toBe(
      'Chicken rice bowl with spinach',
    )
    expect(day1?.meals.find((meal) => meal.slot === 'snack')?.options.cook.name).toBe(
      'Small oats and chicken',
    )

    const laterLambDays = plan.days.filter(
      (day) =>
        day.date !== '2027-01-02' &&
        day.meals.some((meal) => meal.options.cook.id === 'cook-dn-lamb-rack'),
    )
    expect(laterLambDays).toHaveLength(0)
    expect(plan.days[1]?.meals.find((meal) => meal.slot === 'dinner')?.options.cook.id).not.toBe(
      'cook-dn-lamb-rack',
    )
  })

  it('keeps cups of milk out of meals, cooking steps, smoothies, and groceries', () => {
    const milkDrink = /\bmilk\b/i
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const source of MEAL_SOURCES) {
          const option = meal.options[source]
          const copy = [
            option.name,
            option.description,
            option.orderScript ?? '',
            ...(option.recipeSteps ?? []),
            ...option.ingredients.map((item) => `${item.amount} ${item.name}`),
          ].join(' ')
          expect(copy, `${day.date} ${meal.slot} ${source}`).not.toMatch(milkDrink)
        }
      }
    }

    for (const list of plan.groceryLists) {
      for (const item of list.items) {
        expect(item.name).not.toMatch(milkDrink)
      }
    }
  })

  it('keeps cucumber off normal meals and only on rare Asian-style lunches', () => {
    const cucumberDays = plan.days.filter((day) =>
      day.meals.some((meal) =>
        MEAL_SOURCES.some((source) =>
          meal.options[source].ingredients.some((item) => /cucumber/i.test(item.name)) ||
          /cucumber/i.test(
            [
              meal.options[source].name,
              meal.options[source].description,
              meal.options[source].orderScript ?? '',
              ...(meal.options[source].recipeSteps ?? []),
            ].join(' '),
          ),
        ),
      ),
    )

    expect(cucumberDays.length).toBeGreaterThan(0)
    expect(cucumberDays.length).toBeLessThan(20)
    expect(plan.days[0]?.meals.some((meal) => /cucumber/i.test(meal.options.cook.name))).toBe(false)

    for (const day of cucumberDays) {
      expect(day.dayIndex).toBeGreaterThan(7)
      expect(day.dayIndex % 21).toBe(0)
      const lunch = day.meals.find((meal) => meal.slot === 'lunch')
      expect(lunch?.options.cook.id).toBe('cook-ln-asian-cucumber')
      expect(lunch?.options.cook.name).toMatch(/Asian-style/)
      expect(lunch?.options.cook.ingredients.map((item) => item.name)).toContain('cucumber')
      for (const meal of day.meals) {
        if (meal.slot === 'lunch') continue
        for (const source of MEAL_SOURCES) {
          const option = meal.options[source]
          const copy = [
            option.name,
            option.description,
            option.orderScript ?? '',
            ...(option.recipeSteps ?? []),
            ...option.ingredients.map((item) => item.name),
          ].join(' ')
          expect(copy).not.toMatch(/cucumber/i)
        }
      }
    }

    const groceryCucumberLists = plan.groceryLists.filter((list) =>
      list.items.some((item) => /cucumber/i.test(item.name)),
    )
    expect(groceryCucumberLists.length).toBeGreaterThan(0)
    for (const list of groceryCucumberLists) {
      const coversRareDay = cucumberDays.some(
        (day) => day.date >= list.shoppingDate && day.date <= list.coversThrough,
      )
      expect(coversRareDay).toBe(true)
    }
  })
})
