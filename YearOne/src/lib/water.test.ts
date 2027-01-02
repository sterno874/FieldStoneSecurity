import { describe, expect, it } from 'vitest'
import { formatRedSoloCups, formatWaterGoal, redSoloCupCount } from './water.ts'

describe('red Solo cup water goal', () => {
  it('converts the starting 118 oz goal to about 7½ cups', () => {
    expect(redSoloCupCount(118)).toBeCloseTo(7.375)
    expect(formatRedSoloCups(118)).toBe('about 7½ red Solo cups')
    expect(formatWaterGoal(118)).toBe('118 oz · about 7½ red Solo cups')
  })
})
