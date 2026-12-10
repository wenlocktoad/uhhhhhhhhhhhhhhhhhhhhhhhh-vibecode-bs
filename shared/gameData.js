export const TOWERS = {
  arrow: { name: 'Arrow Tower', cost: 50, damage: 8, range: 3, fireRate: 1.5, notes: 'Cheap, fast, single target' },
  cannon: { name: 'Cannon', cost: 120, damage: 30, range: 2.5, fireRate: 0.5, splash: 1, notes: 'Splash damage, slow' },
  frost: { name: 'Frost Tower', cost: 90, damage: 2, range: 2.5, fireRate: 1, slow: 0.4, notes: 'Slows enemies by 40%' }
}

export const ENEMIES = {
  runner: { name: 'Runner', hp: 30, speed: 2, reward: 5 },
  brute: { name: 'Brute', hp: 150, speed: 0.8, reward: 15 },
  swarm: { name: 'Swarmling', hp: 12, speed: 1.6, reward: 2 }
}

export const START = { gold: 150, lives: 20 }
