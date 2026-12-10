import { TOWERS } from '../../../shared/gameData.js'

export function canAfford(gold, towerType) {
  const tower = TOWERS[towerType]
  return Boolean(tower) && gold >= tower.cost
}

export function sellValue(towerType) {
  return Math.floor(TOWERS[towerType].cost * 0.7)
}
