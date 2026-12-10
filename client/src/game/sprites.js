// Paths are served from client/public/sprites. Each sprite has name.svg, name.png and name@2x.png.
const ROOT = '/sprites'

export const SPRITES = {
  base: 'base/vingroup_hq',
  towers: {
    vinfast: 'towers/vinfast_tower',
    winmart: 'towers/winmart_tower',
    vinsmart: 'towers/vinsmart_tower',
    vinhomes: 'towers/vinhomes_tower',
    vinfarm: 'towers/vinfarm_tower',
    vinschool: 'towers/vinschool_tower'
  },
  projectiles: {
    vinfast: 'projectiles/electric_bolt',
    winmart: 'projectiles/shopping_cart',
    vinsmart: 'projectiles/signal_wave',
    vinhomes: 'projectiles/security_guard',
    vinfarm: 'projectiles/vine_seed',
    vinschool: 'projectiles/buff_book'
  },
  enemies: {
    agent: 'enemies/spy_agent',
    runner: 'enemies/spy_runner',
    hacker: 'enemies/spy_hacker',
    infiltrator: 'enemies/spy_disguised',
    enforcer: 'enemies/spy_heavy',
    mastermind: 'enemies/spy_boss_mastermind'
  },
  tiles: {
    grass: 'tiles/grass',
    road: 'tiles/road_straight',
    roadCorner: 'tiles/road_corner',
    pad: 'tiles/build_pad'
  }
}

// Native pixel size at scale 1.
export const SPRITE_SIZE = { base: 256, tower: 128, enemy: 64, boss: 96, projectile: 32, tile: 64 }

export function spriteUrl(key, scale = 1) {
  if (!key) throw new Error('Unknown sprite')
  return `${ROOT}/${key}${scale === 2 ? '@2x' : ''}.png`
}

export function allSpriteKeys() {
  const { base, ...groups } = SPRITES
  return [base, ...Object.values(groups).flatMap(g => Object.values(g))]
}
