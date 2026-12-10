import { describe, it, expect } from 'vitest'
import { canAfford, sellValue } from '../../src/game/economy.js'

describe('economy', () => {
  it('checks if a tower is affordable', () => {
    expect(canAfford(100, 'vinfast')).toBe(true)
    expect(canAfford(99, 'vinfast')).toBe(false)
    expect(canAfford(999, 'unknown')).toBe(false)
  })

  it('refunds 70% when selling', () => {
    expect(sellValue('winmart')).toBe(105)
  })
})
