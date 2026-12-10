import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SPRITES, spriteUrl, allSpriteKeys } from '../../src/game/sprites.js'
import { TOWERS, ENEMIES, START } from '../../../shared/gameData.js'

const publicDir = fileURLToPath(new URL('../../public', import.meta.url))

describe('sprites', () => {
  it('has a tower, projectile and enemy sprite for every unit in gameData', () => {
    expect(Object.keys(SPRITES.towers).sort()).toEqual(Object.keys(TOWERS).sort())
    expect(Object.keys(SPRITES.projectiles).sort()).toEqual(Object.keys(TOWERS).sort())
    expect(Object.keys(SPRITES.enemies).sort()).toEqual(Object.keys(ENEMIES).sort())
  })

  it('builds 1x and 2x png urls', () => {
    expect(spriteUrl(SPRITES.towers.vinfast)).toBe('/sprites/towers/vinfast_tower.png')
    expect(spriteUrl(SPRITES.base, 2)).toBe('/sprites/base/vingroup_hq@2x.png')
  })

  it('throws for an unknown sprite', () => {
    expect(() => spriteUrl(SPRITES.towers.nope)).toThrow('Unknown sprite')
  })

  it('every sprite file exists on disk', () => {
    for (const key of allSpriteKeys()) {
      for (const scale of [1, 2]) {
        expect(existsSync(publicDir + spriteUrl(key, scale)), spriteUrl(key, scale)).toBe(true)
      }
      expect(existsSync(`${publicDir}/sprites/${key}.svg`), key).toBe(true)
    }
  })

  it('starting gold buys at least one tower', () => {
    const cheapest = Math.min(...Object.values(TOWERS).map(t => t.cost))
    expect(START.gold).toBeGreaterThanOrEqual(cheapest)
  })
})
