import { describe, it, expect } from 'vitest'
import { canAfford, sellValue } from '../../src/game/economy.js'

describe('economy', () => {
  it('checks if a tower is affordable', () => {
    expect(canAfford(50, 'arrow')).toBe(true)
    expect(canAfford(49, 'arrow')).toBe(false)
    expect(canAfford(999, 'unknown')).toBe(false)
  })

  it('refunds 70% when selling', () => {
    expect(sellValue('cannon')).toBe(84)
  })
})
