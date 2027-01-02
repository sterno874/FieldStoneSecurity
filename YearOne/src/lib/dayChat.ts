import type { DayPlan, MealOption, MealSlot, MealSource } from '../engine/index.ts'
import { MEAL_SLOTS, placeById, textViolations } from '../engine/index.ts'
import {
  adjustedIngredients,
  isAdjustableIngredient,
  macrosForAmounts,
} from './mealLog.ts'
import {
  MEAL_SOURCE_LABELS,
  allowedSwap,
  eatenMealSource,
  loggedMealSource,
  mealAmountsFor,
  selectedDayMacros,
  selectedMealSource,
  selectedWorkoutSetting,
} from './planView.ts'
import { formatWaterGoal, RED_SOLO_CUP_OZ } from './water.ts'
import { setWorkoutExercises } from './checklists.ts'
import { checkoffKey, mealSwapKey, type AppState } from '../state/appState.ts'

export type ChatIntent = 'question' | 'log' | 'mixed' | 'note'

export type DayChatResult = {
  state: AppState
  reply: string
  intent: ChatIntent
  updates: string[]
}

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

const SOURCE_PATTERNS: { source: MealSource; pattern: RegExp }[] = [
  { source: 'chipotle', pattern: /\bchipotle\b/i },
  { source: 'sweetgreen', pattern: /\bsweetgreen\b|\bkale caesar\b|\bchicken caesar\b/i },
  { source: 'dig', pattern: /\bdig\b/i },
  { source: 'smoothie', pattern: /\bsmoothie\b|\bbagel point\b|\bpure green\b/i },
  { source: 'easy-out', pattern: /\beasy[- ]?out\b|\bjust salad\b|\brotisserie\b|\begg bites\b/i },
  { source: 'cook', pattern: /\bcook(?:ed|ing)?\b|\bhomemade\b|\bat home\b/i },
]

const BREAD_TYPES =
  /\b(sourdough|whole[- ]wheat|wholewheat|rye|white bread|wheat bread|multigrain|pumpernickel|brioche|bagel|english muffin|pita|tortilla|ciabatta|baguette)\b/i

export function normalizeChatText(text: string): string {
  return text
    .trim()
    .replace(/[’']/g, "'")
    .replace(/\bdidn't\b/gi, 'did not')
    .replace(/\bdon't\b/gi, 'do not')
    .replace(/\bcan't\b/gi, 'cannot')
    .replace(/\bwon't\b/gi, 'will not')
    .replace(/\bhaven't\b/gi, 'have not')
    .replace(/\bhasn't\b/gi, 'has not')
    .replace(/\bi'm\b/gi, 'i am')
    .replace(/\s+/g, ' ')
}

export function looksLikeQuestion(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return false
  if (trimmed.endsWith('?')) return true
  const n = normalizeChatText(trimmed).toLowerCase()
  if (/^(how|what|which|when|where|why|who|whose)\b/.test(n)) return true
  if (/^(tell me|remind me|what's|whats|how's|hows)\b/.test(n)) return true
  if (/^(did i|have i|do i|am i|can i|should i|is there|are there)\b/.test(n)) return true
  if (/\b(how many|how much|what type|what kind|what is|what's for|whats for)\b/.test(n)) return true
  return false
}

function splitClauses(text: string): string[] {
  return normalizeChatText(text)
    .split(/(?<=[.!?])\s+|;\s+|,\s+(?:and\s+)?|\s+and\s+|\s+then\s+/i)
    .map((part) => part.trim())
    .filter(Boolean)
}

function isSkip(text: string): boolean {
  return /\b(skip(?:ped)?|did not|do not|never|no)\b/i.test(text) && !/\bnot skip/i.test(text)
}

function hasLogLanguage(text: string): boolean {
  return (
    isSkip(text) ||
    /\b(ate|eaten|had|eat|drank|drink|cooked|logged|finished|worked out|slept|hit the)\b/i.test(text) ||
    parseWaterOz(text) != null ||
    parseSleepHours(text) != null ||
    parseEggCount(text) != null
  )
}

function mentionedSlots(text: string): MealSlot[] {
  const n = text.toLowerCase()
  return MEAL_SLOTS.filter((slot) => {
    if (slot === 'snack') return /\bsnack\b/.test(n)
    return new RegExp(`\\b${slot}\\b`).test(n)
  })
}

function mentionedSource(text: string): MealSource | undefined {
  for (const { source, pattern } of SOURCE_PATTERNS) {
    if (pattern.test(text)) return source
  }
  return undefined
}

function parseWaterOz(text: string): { oz: number; add: boolean } | undefined {
  const n = text.toLowerCase()
  const add = /\b(another|more|plus|additional)\b/.test(n)
  const ounces = n.match(/(\d+(?:\.\d+)?)\s*(?:oz|ounces)\b/)
  if (ounces) return { oz: Number(ounces[1]), add }
  const cups = n.match(/(\d+(?:\.\d+)?)\s*(?:red\s+solo\s+)?cups?\b/)
  if (cups && /\bwater\b/.test(n)) return { oz: Number(cups[1]) * RED_SOLO_CUP_OZ, add }
  const solo = n.match(/(\d+(?:\.\d+)?)\s*red\s+solo/)
  if (solo) return { oz: Number(solo[1]) * RED_SOLO_CUP_OZ, add }
  return undefined
}

function parseSleepHours(text: string): number | undefined {
  const match = text.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/)
  if (match && /\b(sleep|slept|asleep)\b/.test(text.toLowerCase())) return Number(match[1])
  return undefined
}

function parseEggCount(text: string): number | undefined {
  const match = text.toLowerCase().match(/(\d+)\s*eggs?\b/)
  return match ? Number(match[1]) : undefined
}

function mealForSlot(day: DayPlan, slot: MealSlot) {
  return day.meals.find((meal) => meal.slot === slot)
}

function activeMealOption(day: DayPlan, state: AppState, slot: MealSlot): MealOption | undefined {
  const meal = mealForSlot(day, slot)
  if (!meal) return undefined
  const source = loggedMealSource(state, day.date, slot, meal.defaultSource)
  return meal.options[source]
}

function ingredientLines(option: MealOption, amounts: Record<string, number> | undefined): string[] {
  const ingredients =
    option.source === 'cook' ? adjustedIngredients(option, amounts) : option.ingredients
  return ingredients.map((item) => `${item.amount} ${item.name}`.trim())
}

function findIngredientMeals(
  day: DayPlan,
  state: AppState,
  matcher: (name: string, option: MealOption) => boolean,
): { slot: MealSlot; option: MealOption; amount: string; name: string }[] {
  const hits: { slot: MealSlot; option: MealOption; amount: string; name: string }[] = []
  for (const meal of day.meals) {
    const option = activeMealOption(day, state, meal.slot)
    if (!option) continue
    const amounts = mealAmountsFor(state, day.date, meal.slot)
    const ingredients =
      option.source === 'cook' ? adjustedIngredients(option, amounts) : option.ingredients
    for (const ingredient of ingredients) {
      if (matcher(ingredient.name, option)) {
        hits.push({
          slot: meal.slot,
          option,
          amount: ingredient.amount,
          name: ingredient.name,
        })
      }
    }
  }
  return hits
}

function cookRecipeCopy(option: MealOption): string {
  if (option.source !== 'cook' || !option.recipeSteps?.length) return ''
  return ` Steps: ${option.recipeSteps.join(' ')}`
}

function listedFoods(day: DayPlan, state: AppState, slot?: MealSlot): string {
  const slots = slot ? [slot] : MEAL_SLOTS
  return slots
    .map((item) => {
      const option = activeMealOption(day, state, item)
      if (!option) return ''
      const amounts = mealAmountsFor(state, day.date, item)
      return `${SLOT_LABELS[item]} (${option.name}): ${ingredientLines(option, amounts).join(', ')}.${cookRecipeCopy(option)}`
    })
    .filter(Boolean)
    .join(' ')
}

function workoutCopy(day: DayPlan, state: AppState): string {
  const setting = selectedWorkoutSetting(state, day.date)
  const workout = day.workout[setting]
  const moves = workout.moves.map((move) => `${move.name}: ${move.detail}`).join('; ')
  return `${workout.title} (${setting}, ${workout.durationMin} min). ${workout.intent} Moves: ${moves}.`
}

function filterWarning(text: string): string | undefined {
  const hits = textViolations(text)
  if (hits.length === 0) return undefined
  return 'That food is outside the locked Year One filters (no tomatoes, beans, beets, or mayonnaise; peppers stay rare). The plan meals stay on the allowed list.'
}

function describeOption(slot: MealSlot, option: MealOption, amounts: Record<string, number> | undefined): string {
  const place = placeById(option.placeId)
  const order = option.orderScript ? ` Order: ${option.orderScript}` : ''
  return `${SLOT_LABELS[slot]} is ${option.name} (${MEAL_SOURCE_LABELS[option.source]} at ${place.name}). ${option.description} Ingredients: ${ingredientLines(option, amounts).join(', ')}.${cookRecipeCopy(option)}${order}`
}

function describeSlot(day: DayPlan, state: AppState, slot: MealSlot): string {
  const meal = mealForSlot(day, slot)
  const option = activeMealOption(day, state, slot)
  if (!meal || !option) return `No ${SLOT_LABELS[slot].toLowerCase()} is planned today.`
  const amounts = mealAmountsFor(state, day.date, slot)
  const eaten = eatenMealSource(state, day.date, slot)
  const logged = eaten ? ` Logged as ${MEAL_SOURCE_LABELS[eaten]}.` : ''
  let text = `${describeOption(slot, option, option.source === 'cook' ? amounts : undefined)}${logged}`
  const cook = meal.options.cook
  if (cook.id === 'cook-dn-lamb-rack' && option.id !== cook.id) {
    text += ` Today's cook dinner is still ${describeOption(slot, cook, undefined)}`
  }
  return text
}

export function answerDayQuestion(state: AppState, day: DayPlan, raw: string): string {
  const text = normalizeChatText(raw)
  const n = text.toLowerCase()
  const slots = mentionedSlots(n)
  const slot = slots[0]
  const blocked = filterWarning(n)
  if (blocked && /\b(can i|should i|what about|add|eat)\b/.test(n)) return blocked

  if (/\bhow many eggs\b|\beggs?\b/.test(n) && /\b(how many|how much|eggs?)\b/.test(n) && looksLikeQuestion(raw)) {
    const hits = findIngredientMeals(day, state, (name) => name.toLowerCase() === 'eggs').filter(
      (hit) => !slot || hit.slot === slot,
    )
    if (hits.length === 0) {
      return `Today's selected or logged meals do not list eggs${slot ? ` for ${SLOT_LABELS[slot].toLowerCase()}` : ''}. ${listedFoods(day, state, slot)}`
    }
    return hits
      .map((hit) => `${SLOT_LABELS[hit.slot]} (${hit.option.name}) lists ${hit.amount} eggs.${cookRecipeCopy(hit.option)}`)
      .join(' ')
  }

  if (/\bbread\b|\btoast\b/.test(n)) {
    const hits = findIngredientMeals(day, state, (name) => /\bbread\b|\btoast\b/i.test(name)).filter(
      (hit) => !slot || hit.slot === slot,
    )
    if (hits.length === 0) {
      const toastMeals = day.meals
        .map((meal) => ({ slot: meal.slot, option: activeMealOption(day, state, meal.slot) }))
        .filter((item) => item.option && /\btoast\b|\bbread\b/i.test(`${item.option.name} ${item.option.description}`))
        .filter((item) => !slot || item.slot === slot)
      if (toastMeals.length > 0) {
        return toastMeals
          .map((item) => {
            const option = item.option!
            const amounts = mealAmountsFor(state, day.date, item.slot)
            return `${SLOT_LABELS[item.slot]} (${option.name}) mentions toast, but the ingredient list is: ${ingredientLines(option, amounts).join(', ')}. The plan does not name a bread type.${cookRecipeCopy(option)}`
          })
          .join(' ')
      }
      return `Today's selected or logged meals do not list bread${slot ? ` for ${SLOT_LABELS[slot].toLowerCase()}` : ''}. ${listedFoods(day, state, slot)}`
    }
    return hits
      .map((hit) => {
        const namedType = `${hit.option.name} ${hit.option.description} ${hit.name}`.match(BREAD_TYPES)
        if (namedType) {
          return `${SLOT_LABELS[hit.slot]} (${hit.option.name}) lists ${hit.amount} ${hit.name} (${namedType[1]}).${cookRecipeCopy(hit.option)}`
        }
        return `${SLOT_LABELS[hit.slot]} (${hit.option.name}) lists ${hit.amount} ${hit.name}. The plan does not name a bread type.${cookRecipeCopy(hit.option)}`
      })
      .join(' ')
  }

  if (/\bworkout\b|\bwalk\b|\bexercise\b|\bgym\b|\bmoves?\b|\bhow long\b/.test(n) && looksLikeQuestion(raw)) {
    return `Today's workout: ${workoutCopy(day, state)}`
  }

  if (/\blamb\b/.test(n)) {
    const dinner = mealForSlot(day, 'dinner')
    const lamb = dinner?.options.cook.id === 'cook-dn-lamb-rack' ? dinner.options.cook : undefined
    if (lamb) return describeOption('dinner', lamb, undefined)
    return `Today's cook dinner does not list lamb. ${listedFoods(day, state, 'dinner')}`
  }

  if (/\brecipe\b|\bhow (?:do i|to) cook\b|\bsteps\b/.test(n)) {
    const targetSlots = slot ? [slot] : MEAL_SLOTS
    return targetSlots
      .map((item) => {
        const option = activeMealOption(day, state, item)
        if (!option) return ''
        if (option.source === 'cook' && option.recipeSteps?.length) {
          return `${SLOT_LABELS[item]} (${option.name}): ${option.recipeSteps.join(' ')}`
        }
        if (option.orderScript) {
          return `${SLOT_LABELS[item]} (${option.name}): ${option.orderScript}`
        }
        return `${SLOT_LABELS[item]} (${option.name}): ${option.description}`
      })
      .filter(Boolean)
      .join(' ')
  }

  if (/\bwater\b/.test(n) && looksLikeQuestion(raw)) {
    const logged = state.waterOz[day.date] ?? 0
    return `Water goal is ${formatWaterGoal(day.targets.waterOz)}. Logged today: ${logged} oz.`
  }

  if (/\bcalor|\bprotein|\bmacros?\b|\bcarbs?\b|\bfat\b/.test(n)) {
    const macros = selectedDayMacros(day, state)
    if (slot) {
      const option = activeMealOption(day, state, slot)
      if (!option) return `No ${SLOT_LABELS[slot].toLowerCase()} is planned today.`
      const mealMacros = macrosForAmounts(option, mealAmountsFor(state, day.date, slot))
      return `${SLOT_LABELS[slot]} (${option.name}) is estimated at ${mealMacros.calories} kcal and ${mealMacros.proteinG} g protein.${cookRecipeCopy(option)}`
    }
    return `Today's estimate from selected or logged meals is ${macros.calories} / ${day.targets.calories} kcal and ${macros.proteinG} / ${day.targets.proteinG} g protein.`
  }

  if (slot) return describeSlot(day, state, slot)

  if (/\b(eat|meal|breakfast|lunch|dinner|snack|food|nutrition)\b/.test(n) || looksLikeQuestion(raw)) {
    return `Today's meals: ${listedFoods(day, state)}. Workout: ${workoutCopy(day, state)}`
  }

  return `I can answer from today's plan. ${listedFoods(day, state)}. Workout: ${workoutCopy(day, state)}`
}

function setCheckoff(state: AppState, date: string, item: string, value: boolean): AppState {
  return {
    ...state,
    checkoffs: { ...state.checkoffs, [checkoffKey(date, item)]: value },
  }
}

function applyMealLog(
  state: AppState,
  day: DayPlan,
  slot: MealSlot,
  source: MealSource | undefined,
  skipped: boolean,
  eggCount: number | undefined,
  updates: string[],
): AppState {
  const meal = mealForSlot(day, slot)
  if (!meal) return state
  let next = state
  if (skipped) {
    next = setCheckoff(next, day.date, `meal:${slot}`, false)
    const eaten = { ...next.eatenMeals }
    delete eaten[mealSwapKey(day.date, slot)]
    next = { ...next, eatenMeals: eaten }
    updates.push(`Marked ${SLOT_LABELS[slot].toLowerCase()} as skipped.`)
    return next
  }

  const chosen =
    source && allowedSwap(day, slot, source)
      ? source
      : selectedMealSource(next, day.date, slot, meal.defaultSource)
  next = {
    ...next,
    eatenMeals: { ...next.eatenMeals, [mealSwapKey(day.date, slot)]: chosen },
  }
  next = setCheckoff(next, day.date, `meal:${slot}`, true)
  updates.push(`Logged ${SLOT_LABELS[slot].toLowerCase()} as ${MEAL_SOURCE_LABELS[chosen]}.`)

  if (eggCount != null) {
    const cook = meal.options.cook
    const eggs = cook.ingredients.find((item) => item.name.toLowerCase() === 'eggs')
    if (eggs && isAdjustableIngredient(eggs) && chosen === 'cook') {
      const key = mealSwapKey(day.date, slot)
      next = {
        ...next,
        mealAmounts: {
          ...next.mealAmounts,
          [key]: { ...next.mealAmounts[key], eggs: eggCount },
        },
      }
      updates.push(`Set ${SLOT_LABELS[slot].toLowerCase()} eggs to ${eggCount}.`)
    }
  }
  return next
}

function inferSlotForFood(day: DayPlan, state: AppState, text: string): MealSlot | undefined {
  const n = text.toLowerCase()
  if (/\beggs?\b|\boats\b|\btoast\b|\bscramble\b/.test(n)) {
    const breakfast = activeMealOption(day, state, 'breakfast')
    if (breakfast && /egg|oat|toast|scramble/i.test(`${breakfast.name} ${breakfast.ingredients.map((i) => i.name).join(' ')}`)) {
      return 'breakfast'
    }
  }
  if (/\bchipotle\b|\bsweetgreen\b|\bdig\b/.test(n)) {
    if (!eatenMealSource(state, day.date, 'lunch')) return 'lunch'
    if (!eatenMealSource(state, day.date, 'dinner')) return 'dinner'
    return 'lunch'
  }
  return undefined
}

export function applyDayLog(state: AppState, day: DayPlan, raw: string): { state: AppState; updates: string[] } {
  const updates: string[] = []
  let next = state
  const clauses = splitClauses(raw)
  const whole = normalizeChatText(raw)

  for (const clause of clauses.length > 0 ? clauses : [whole]) {
    const skipped = isSkip(clause)
    const slots = mentionedSlots(clause)
    const source = mentionedSource(clause)
    const eggCount = parseEggCount(clause)
    const water = parseWaterOz(clause)
    const sleepHours = parseSleepHours(clause)

    const logging = hasLogLanguage(clause)
    if (logging && slots.length > 0) {
      for (const slot of slots) {
        next = applyMealLog(next, day, slot, source, skipped, eggCount, updates)
      }
    } else if (logging && (source || eggCount != null || /\b(ate|eaten|had|eat)\b/i.test(clause))) {
      const inferred = inferSlotForFood(day, next, clause)
      if (inferred) next = applyMealLog(next, day, inferred, source, skipped, eggCount, updates)
    }

    if (logging && /\b(workout|worked out|exercise|walk(?:ed)?|glute|gym|trained)\b/i.test(clause)) {
      if (/\bgym\b/i.test(clause) && !skipped) {
        next = { ...next, workoutSetting: { ...next.workoutSetting, [day.date]: 'gym' } }
        updates.push('Set the workout to gym.')
      } else if (/\bhome\b/i.test(clause) && /\b(workout|walk|exercise)\b/i.test(clause) && !skipped) {
        next = { ...next, workoutSetting: { ...next.workoutSetting, [day.date]: 'home' } }
        updates.push('Set the workout to home.')
      }
      next = setCheckoff(next, day.date, 'workout', !skipped)
      const workoutItem = day.checklist.find(
        (item) => item === day.workout.home.title || item === day.workout.gym.title,
      )
      if (workoutItem) next = setCheckoff(next, day.date, `check:${workoutItem}`, !skipped)
      const setting = selectedWorkoutSetting(next, day.date)
      next = setWorkoutExercises(next, day.date, setting, day.workout[setting], !skipped)
      updates.push(skipped ? 'Marked the workout as skipped.' : 'Marked the workout done.')
    }

    if (water) {
      const current = next.waterOz[day.date] ?? 0
      const oz = water.add ? current + water.oz : water.oz
      next = { ...next, waterOz: { ...next.waterOz, [day.date]: oz } }
      if (oz >= day.targets.waterOz) next = setCheckoff(next, day.date, 'water', true)
      updates.push(`Logged water at ${oz} oz.`)
    } else if (logging && /\bwater\b/i.test(clause)) {
      if (skipped) {
        next = setCheckoff(next, day.date, 'water', false)
        updates.push('Marked the water goal as not hit.')
      } else if (/\b(hit|goal|done|finished)\b/i.test(clause)) {
        next = {
          ...next,
          waterOz: { ...next.waterOz, [day.date]: Math.max(next.waterOz[day.date] ?? 0, day.targets.waterOz) },
        }
        next = setCheckoff(next, day.date, 'water', true)
        updates.push(`Marked the water goal (${day.targets.waterOz} oz).`)
      }
    }

    if (sleepHours != null) {
      next = { ...next, sleepHours: { ...next.sleepHours, [day.date]: sleepHours } }
      next = setCheckoff(next, day.date, 'sleep', sleepHours >= 7)
      updates.push(`Logged sleep at ${sleepHours} hours.`)
    } else if (logging && /\bsleep|slept\b/i.test(clause)) {
      next = setCheckoff(next, day.date, 'sleep', !skipped)
      updates.push(skipped ? 'Marked sleep as skipped.' : 'Marked sleep 7+ hours.')
    }

    if (/\bprotein at breakfast\b/i.test(clause) || (/\bprotein\b/i.test(clause) && /\bbreakfast\b/i.test(clause))) {
      next = setCheckoff(next, day.date, 'check:Protein at breakfast', !skipped)
      updates.push(skipped ? 'Unchecked protein at breakfast.' : 'Checked protein at breakfast.')
    }

    if (/\bkeep foods you already like\b/i.test(clause)) {
      next = setCheckoff(next, day.date, 'check:Keep foods you already like', !skipped)
      updates.push(skipped ? 'Unchecked keep foods you already like.' : 'Checked keep foods you already like.')
    }
  }

  return { state: next, updates }
}

function appendRecord(state: AppState, date: string, raw: string, reply: string): AppState {
  const entry = { at: new Date().toISOString(), text: raw.trim(), reply }
  const previousNotes = state.notes[date]?.trim()
  const chatLine = `Chat: ${raw.trim()}`
  return {
    ...state,
    notes: {
      ...state.notes,
      [date]: previousNotes ? `${previousNotes}\n${chatLine}` : chatLine,
    },
    chatLog: {
      ...state.chatLog,
      [date]: [...(state.chatLog[date] ?? []), entry],
    },
  }
}

export function handleDayChat(state: AppState, day: DayPlan, raw: string): DayChatResult {
  const text = raw.trim()
  if (!text) {
    return { state, reply: 'Type or speak what you did, what you skipped, or a question about today.', intent: 'note', updates: [] }
  }

  const question = looksLikeQuestion(text)
  const shouldLog = !question || hasLogLanguage(text)
  const logAttempt = shouldLog ? applyDayLog(state, day, text) : { state, updates: [] as string[] }
  const hasLog = logAttempt.updates.length > 0

  let intent: ChatIntent = 'note'
  let next = state
  let reply: string
  let updates: string[] = []

  if (question && hasLog) {
    intent = 'mixed'
    next = logAttempt.state
    updates = logAttempt.updates
    reply = `${updates.join(' ')} ${answerDayQuestion(next, day, text)}`.trim()
  } else if (question) {
    intent = 'question'
    reply = answerDayQuestion(state, day, text)
  } else if (hasLog) {
    intent = 'log'
    next = logAttempt.state
    updates = logAttempt.updates
    reply = updates.join(' ')
  } else {
    reply = 'Saved that to today’s chat log and notes. I did not change meals, water, or the workout from that message.'
  }

  next = appendRecord(next, day.date, text, reply)
  return { state: next, reply, intent, updates }
}
