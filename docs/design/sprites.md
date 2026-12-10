# Sprites: how to use them

All game art for **Vingroup HQ Defense**: the player defends Vingroup HQ, the towers are Vingroup companies, and the enemies are spies trying to steal data.

To see every sprite with its stats, open [asset-sheet.html](asset-sheet.html) in a browser.

## Where the files are

```
client/public/sprites/
  base/         vingroup_hq
  towers/       vinfast_tower, winmart_tower, vinsmart_tower, vinhomes_tower, vinfarm_tower, vinschool_tower
  enemies/      spy_agent, spy_runner, spy_hacker, spy_disguised, spy_heavy, spy_boss_mastermind
  projectiles/  electric_bolt, shopping_cart, signal_wave, security_guard, vine_seed, buff_book
  tiles/        grass, road_straight, road_corner, build_pad
```

Every sprite comes in three files:

| File | Use it for |
|---|---|
| `name.svg` | The source. Edit this one. |
| `name.png` | Drawing in the game at normal size |
| `name@2x.png` | Drawing on high-resolution screens, or when you scale sprites up |

Vite serves `client/public` from the site root, so `client/public/sprites/towers/vinfast_tower.png` is loaded as `/sprites/towers/vinfast_tower.png`.

All PNGs have transparent backgrounds except the tiles, which are solid.

## Don't type file paths: use `sprites.js`

[client/src/game/sprites.js](../../client/src/game/sprites.js) maps every game key to its file. The keys are the same as in `shared/gameData.js`.

```js
import { SPRITES, spriteUrl } from './game/sprites.js'

spriteUrl(SPRITES.towers.vinfast)      // '/sprites/towers/vinfast_tower.png'
spriteUrl(SPRITES.enemies.hacker, 2)   // '/sprites/enemies/spy_hacker@2x.png'
spriteUrl(SPRITES.projectiles.winmart) // the shopping cart WinMart throws
spriteUrl(SPRITES.base)                // Vingroup HQ
```

| Group | Keys |
|---|---|
| `SPRITES.towers` | `vinfast`, `winmart`, `vinsmart`, `vinhomes`, `vinfarm`, `vinschool` |
| `SPRITES.projectiles` | same keys as towers: the thing each tower fires |
| `SPRITES.enemies` | `agent`, `runner`, `hacker`, `infiltrator`, `enforcer`, `mastermind` |
| `SPRITES.tiles` | `grass`, `road`, `roadCorner`, `pad` |
| `SPRITES.base` | the HQ (a single sprite, not a group) |

So the drawing code can go straight from game state to a sprite: `SPRITES.towers[tower.type]`, `SPRITES.enemies[enemy.type]`.

## Loading and drawing on the canvas

Load every image once before the game starts, then reuse them.

```js
import { allSpriteKeys, spriteUrl } from './game/sprites.js'

export async function loadSprites() {
  const scale = window.devicePixelRatio > 1 ? 2 : 1
  const images = {}
  await Promise.all(allSpriteKeys().map(async key => {
    const img = new Image()
    img.src = spriteUrl(key, scale)
    await img.decode()
    images[key] = img
  }))
  return images
}

// later, in the renderer
ctx.drawImage(images[SPRITES.towers.vinfast], x, y, w, h)
```

Keep this loader in the UI or renderer code, not in `client/src/game/`, because it uses the DOM (`Image`, `window`). Only `sprites.js` belongs in `game/`.

## Sizes and where to anchor them

The map grid is **64 px per tile**. These are the suggested sizes to draw each sprite at:

| Sprite | File size (1x) | Draw at | Anchor point |
|---|---|---|---|
| Tile | 64×64 | 64×64 | top-left corner of the tile |
| Tower | 128×128 | 64×64 (one tile) | centre of the build pad |
| Spy | 64×64 | 40×40 | feet: bottom-centre, about 90% down |
| Boss (Mastermind) | 96×96 | 64×64 | bottom-centre |
| Vingroup HQ | 256×256 | 128×128 (2×2 tiles) | bottom-centre, at the end of the path |
| Projectile | 32×32 | 16 to 24 px | centre |

Towers and spies stand on a shadow near the bottom of the image. Line up the bottom-centre with the spot on the map, not the top-left corner, or they look like they're floating. To draw at the bottom-centre:

```js
ctx.drawImage(img, px - w / 2, py - h * 0.9, w, h)
```

## Road tiles

- `road_straight` runs **left to right**. Rotate it 90° for a vertical road.
- `road_corner` joins the **left and bottom** edges. Rotate it 90°, 180° or 270° for the other three corners.

```js
function drawRotated(ctx, img, x, y, size, degrees) {
  ctx.save()
  ctx.translate(x + size / 2, y + size / 2)
  ctx.rotate(degrees * Math.PI / 180)
  ctx.drawImage(img, -size / 2, -size / 2, size, size)
  ctx.restore()
}
```

`build_pad` marks a tile where the player is allowed to place a tower.

## What each sprite is for

| Tower | Sprite idea | Gameplay |
|---|---|---|
| VinFast | EV charger with an electric coil | Fast shots at one spy |
| WinMart | Store with a cart catapult | Slow shots that hit a group |
| VinSmart | Phone with a signal jammer | Stuns spies and reveals Infiltrators |
| Vinhomes | Apartment block | Sends security guards to block the road (`security_guard` sprite) |
| VinFarm | Barn and silo with vines | Slows spies |
| Vinschool | School with a bell tower | No attack; boosts nearby towers. Draw `buff_book` above each boosted tower. |

| Spy | Gameplay |
|---|---|
| Agent | Basic enemy |
| Runner | Fast, low HP |
| Hacker | Briefly shuts down a nearby tower |
| Infiltrator | Hidden until a VinSmart reveals it. Draw it faded (for example `ctx.globalAlpha = 0.4`) while hidden. |
| Enforcer | Slow tank; takes half damage from splash |
| The Mastermind | Boss; keeps dropping Runners |

The numbers (cost, damage, HP, speed) live in [shared/gameData.js](../../shared/gameData.js). Read them from there and never copy them into other files.

## Adding or changing a sprite

1. Edit or add the `.svg` in `client/public/sprites/<group>/`. Use the same style: dark outline `#1a1a2e`, flat colours, a shadow ellipse at the bottom.
2. Regenerate the PNGs. From the repo root run `python tools/export_server.py`, then open http://localhost:8766/tools/export.html. It rewrites `name.png` and `name@2x.png` next to every SVG.
3. For a new tower or enemy, add its key to `SPRITES` in `client/src/game/sprites.js` and its stats to `shared/gameData.js`.
4. Run `npm test`. `client/tests/unit/sprites.test.js` fails if a tower or enemy in `gameData.js` has no sprite, or if any of the SVG or PNG files is missing.
