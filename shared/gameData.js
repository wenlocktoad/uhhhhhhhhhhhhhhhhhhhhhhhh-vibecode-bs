// Range in tiles, fireRate in shots/s, speed in tiles/s, durations in seconds.
export const TOWERS = {
  vinfast: { name: 'VinFast', cost: 100, damage: 8, range: 3, fireRate: 4, notes: 'EV charger coil. Rapid fire, single target' },
  winmart: { name: 'WinMart', cost: 150, damage: 30, range: 3.5, fireRate: 0.6, splash: 1, notes: 'Throws shopping carts. Splash damage, slow' },
  vinsmart: { name: 'VinSmart', cost: 125, damage: 4, range: 3, fireRate: 1, stun: 0.8, reveals: true, notes: 'Signal jammer. Stuns and reveals disguised spies' },
  vinhomes: { name: 'Vinhomes', cost: 175, damage: 10, range: 2, fireRate: 1, guards: { count: 3, hp: 60, respawn: 8 }, notes: 'Sends security guards to block the road' },
  vinfarm: { name: 'VinFarm', cost: 110, damage: 3, range: 2.5, fireRate: 0.8, slow: 0.4, slowDuration: 2, notes: 'Vines slow spies by 40%' },
  vinschool: { name: 'Vinschool', cost: 200, damage: 0, range: 2, fireRate: 0, aura: { damage: 0.25, range: 0.15 }, notes: 'No attack. Boosts nearby towers: +25% damage, +15% range' }
}

export const ENEMIES = {
  agent: { name: 'Agent', hp: 60, speed: 1, reward: 8, lives: 1 },
  runner: { name: 'Runner', hp: 30, speed: 2.2, reward: 6, lives: 1 },
  hacker: { name: 'Hacker', hp: 80, speed: 0.9, reward: 15, lives: 1, disablesTower: { duration: 2, cooldown: 6 } },
  infiltrator: { name: 'Infiltrator', hp: 70, speed: 1.1, reward: 15, lives: 2, hidden: true },
  enforcer: { name: 'Enforcer', hp: 300, speed: 0.6, reward: 25, lives: 2, splashResist: 0.5 },
  mastermind: { name: 'The Mastermind', hp: 2000, speed: 0.5, reward: 200, lives: 10, boss: true, spawns: { type: 'runner', count: 2, every: 5 } }
}

export const BASE = { name: 'Vingroup HQ', notes: 'Spies that reach the HQ steal data and cost lives' }

export const START = { gold: 250, lives: 20 }
