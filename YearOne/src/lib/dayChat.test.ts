import { describe, expect, it } from 'vitest'
import { generateYearPlan } from '../engine/generate.ts'
import { DEFAULT_APP_STATE, checkoffKey, mealSwapKey } from '../state/appState.ts'
import { answerDayQuestion, handleDayChat, looksLikeQuestion } from './dayChat.ts'

const plan = generateYearPlan()
const day = plan.days[0]!

describe('today chat logging', () => {
  it('logs breakfast, Chipotle lunch, water, and a skipped workout', () => {
    const result = handleDayChat(
      DEFAULT_APP_STATE,
      day,
      'I ate breakfast, had Chipotle for lunch, drank 32 oz of water, and skipped the workout.',
    )

    expect(result.intent).toBe('log')
    expect(result.state.eatenMeals[mealSwapKey(day.date, 'breakfast')]).toBe('cook')
    expect(result.state.checkoffs[checkoffKey(day.date, 'meal:breakfast')]).toBe(true)
    expect(result.state.eatenMeals[mealSwapKey(day.date, 'lunch')]).toBe('chipotle')
    expect(result.state.waterOz[day.date]).toBe(32)
    expect(result.state.checkoffs[checkoffKey(day.date, 'workout')]).toBe(false)
    expect(result.state.notes[day.date]).toContain('Chat: I ate breakfast')
    expect(result.state.chatLog[day.date]?.[0]?.text).toMatch(/Chipotle/)
  })

  it('records a custom egg count on a cook breakfast', () => {
    const result = handleDayChat(DEFAULT_APP_STATE, day, 'I cooked breakfast and ate 6 eggs.')
    expect(result.state.mealAmounts[mealSwapKey(day.date, 'breakfast')]?.eggs).toBe(6)
    expect(result.state.checkoffs[checkoffKey(day.date, 'meal:breakfast')]).toBe(true)
  })

  it('marks a skipped meal without logging it as eaten', () => {
    const eaten = handleDayChat(DEFAULT_APP_STATE, day, 'I ate dinner.').state
    const skipped = handleDayChat(eaten, day, 'I skipped dinner.')
    expect(skipped.state.checkoffs[checkoffKey(day.date, 'meal:dinner')]).toBe(false)
    expect(skipped.state.eatenMeals[mealSwapKey(day.date, 'dinner')]).toBeUndefined()
  })
})

describe('today chat questions', () => {
  it('answers how many eggs from the selected cook breakfast', () => {
    expect(looksLikeQuestion('how many eggs')).toBe(true)
    const reply = answerDayQuestion(DEFAULT_APP_STATE, day, 'how many eggs')
    expect(reply).toMatch(/Breakfast/)
    expect(reply).toMatch(/5 eggs/)
    expect(reply).not.toMatch(/rack of lamb/)
    expect(reply).toMatch(/wilt 2 cups spinach/)
    expect(reply).toMatch(/serve the scramble with the toast and chicken/)
    expect(reply).not.toMatch(/milk/)
  })

  it('answers dinner and lamb questions from the marinated rack of lamb', () => {
    const asked = handleDayChat(DEFAULT_APP_STATE, day, 'what is for dinner')
    expect(asked.intent).toBe('question')
    expect(asked.state.checkoffs[checkoffKey(day.date, 'meal:dinner')]).toBeUndefined()
    const dinner = asked.reply
    expect(dinner).toMatch(/Marinated rack of lamb/)
    expect(dinner).toMatch(/6 oz cooked rack of lamb/)
    expect(dinner).toMatch(/olive oil, lemon, thyme, garlic, and rosemary/)
    expect(dinner).toMatch(/potatoes/)
    expect(dinner).toMatch(/broccoli/)
    expect(dinner).not.toMatch(/sheet-pan eggs/i)

    const lamb = answerDayQuestion(DEFAULT_APP_STATE, day, 'how do I cook the lamb')
    expect(lamb).toMatch(/425/)
    expect(lamb).toMatch(/already marinated/)
    expect(lamb).toMatch(/rack of lamb/)
    expect(dinner).toMatch(/Leave the marinade on/)
  })

  it('includes existing cook recipe steps for breakfast and lunch', () => {
    const breakfast = answerDayQuestion(DEFAULT_APP_STATE, day, 'what is for breakfast')
    expect(breakfast).toMatch(/Spinach scramble and toast/)
    expect(breakfast).toMatch(/wilt 2 cups spinach/)
    expect(breakfast).toMatch(/Beat 5 eggs, add them to the skillet, and scramble/)

    const lunch = answerDayQuestion(DEFAULT_APP_STATE, day, 'how do I cook lunch')
    expect(lunch).toMatch(/Cook or reheat rice/)
    expect(lunch).toMatch(/carrots, and 1 cup spinach/)
    expect(lunch).not.toMatch(/cucumber/)
  })

  it('keeps the lamb cook dinner visible when dinner is swapped', () => {
    const swapped = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey(day.date, 'dinner')]: 'chipotle' as const },
    }
    const reply = answerDayQuestion(swapped, day, 'what is for dinner')
    expect(reply).toMatch(/Chipotle/)
    expect(reply).toMatch(/Today's cook dinner is still/)
    expect(reply).toMatch(/Marinated rack of lamb/)
  })

  it('uses a logged cook amount when answering egg questions', () => {
    const logged = handleDayChat(DEFAULT_APP_STATE, day, 'I ate 6 eggs for breakfast.').state
    const reply = answerDayQuestion(logged, day, 'How many eggs for breakfast?')
    expect(reply).toMatch(/6 eggs/)
  })

  it('does not invent a bread type when the plan only lists bread', () => {
    const reply = answerDayQuestion(DEFAULT_APP_STATE, day, 'what type of bread')
    expect(reply).toMatch(/1 slice bread/)
    expect(reply).toMatch(/does not name a bread type/)
    expect(reply).not.toMatch(/sourdough|whole wheat|rye/i)
    expect(reply).toMatch(/wilt 2 cups spinach/)
  })

  it('says what the meal lists when breakfast is swapped off toast', () => {
    const swapped = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey(day.date, 'breakfast')]: 'chipotle' as const },
    }
    const reply = answerDayQuestion(swapped, day, 'what type of bread for breakfast?')
    expect(reply).toMatch(/do not list bread/)
    expect(reply).toMatch(/Chipotle chicken|brown rice|lettuce/)
  })

  it('answers workout questions from the selected home or gym version', () => {
    const reply = answerDayQuestion(DEFAULT_APP_STATE, day, 'What is today’s workout?')
    expect(reply).toMatch(/walk/i)
    expect(reply).toMatch(/glute bridge/i)
  })

  it('keeps locked food filters in answers', () => {
    const reply = answerDayQuestion(DEFAULT_APP_STATE, day, 'Can I add beans and tomato salsa?')
    expect(reply).toMatch(/locked Year One filters/)
  })

  it('does not mention milk or cucumber in day-1 cook answers', () => {
    const reply = answerDayQuestion(DEFAULT_APP_STATE, day, 'what should I eat today')
    expect(reply).not.toMatch(/\bmilk\b/i)
    expect(reply).not.toMatch(/cucumber/i)
  })
})
