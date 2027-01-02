import { describe, expect, it } from 'vitest'
import { generateYearPlan } from '../engine/generate.ts'
import { DEFAULT_APP_STATE } from '../state/appState.ts'
import { waistSeries, weeklyCompletionSeries, weightSeries } from './progressSeries.ts'

describe('progress series', () => {
  const plan = generateYearPlan()

  it('charts logged weights over time', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      weights: [
        { date: '2027-01-02', weightLb: 235 },
        { date: '2027-01-09', weightLb: 233 },
      ],
    }
    expect(weightSeries(state)).toEqual([
      { date: '2027-01-02', value: 235 },
      { date: '2027-01-09', value: 233 },
    ])
  })

  it('uses the 39 inch midpoint until a waist is logged', () => {
    expect(waistSeries(DEFAULT_APP_STATE)).toEqual([{ date: '2027-01-02', value: 39 }])
    const logged = {
      ...DEFAULT_APP_STATE,
      weights: [{ date: '2027-01-04', weightLb: 234, waistIn: 38 }],
    }
    expect(waistSeries(logged)).toEqual([{ date: '2027-01-04', value: 38 }])
  })

  it('builds weekly completion through today', () => {
    const series = weeklyCompletionSeries(plan, DEFAULT_APP_STATE, '2027-01-04')
    expect(series[0]?.date).toBe('W1')
    expect(series.length).toBeGreaterThan(0)
  })
})
