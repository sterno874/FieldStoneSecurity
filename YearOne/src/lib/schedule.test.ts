import { describe, expect, it } from 'vitest'
import { DEFAULT_APP_STATE } from '../state/appState.ts'
import { defaultWorkoutSetting, selectedWorkoutSetting, workoutScheduleNote } from './planView.ts'

describe('work schedule defaults', () => {
  it('defaults weekday office days to gym and weekends to home', () => {
    expect(defaultWorkoutSetting(DEFAULT_APP_STATE, '2027-01-04')).toBe('gym')
    expect(defaultWorkoutSetting(DEFAULT_APP_STATE, '2027-01-02')).toBe('home')
    expect(defaultWorkoutSetting(DEFAULT_APP_STATE, '2027-01-03')).toBe('home')
  })

  it('defaults a date marked WFH to home without locking weekdays', () => {
    const state = { ...DEFAULT_APP_STATE, wfhDates: { '2027-01-04': true } }
    expect(defaultWorkoutSetting(state, '2027-01-04')).toBe('home')
    expect(defaultWorkoutSetting(state, '2027-01-05')).toBe('gym')
    expect(defaultWorkoutSetting(state, '2027-01-11')).toBe('gym')
  })

  it('lets an explicit workout pick override the default', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      wfhDates: { '2027-01-04': true },
      workoutSetting: { '2027-01-04': 'gym' as const },
    }
    expect(selectedWorkoutSetting(state, '2027-01-04')).toBe('gym')
  })

  it('mentions gym-by-work and home-by-6 on a weekday', () => {
    expect(workoutScheduleNote(DEFAULT_APP_STATE, '2027-01-04')).toMatch(/gym by work/)
    expect(workoutScheduleNote(DEFAULT_APP_STATE, '2027-01-04')).toMatch(/home by 6/)
  })
})
