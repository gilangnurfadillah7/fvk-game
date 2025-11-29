# Fist of Resistance - Slingshot Physics Game

A small Angry Birds-style slingshot physics game with a completely fictional cast, built using:

- Phaser 3 (with MatterJS physics)
- Vite for the dev server and bundling
- JavaScript (ES modules)

All art is generated programmatically at runtime as simple cartoon placeholders using Phaser's Canvas/Graphics API. No external image files are required.

---

## 1. Getting Started

### Prerequisites

- Node.js (v18 or newer is recommended)
- npm (comes with Node)

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Vite will print a local development URL (by default `http://localhost:5173`). Open it in your browser and the game should load automatically.

---

## 2. Controls and Gameplay

### Controls

- Click and hold on the fist projectile near the slingshot.
- Drag within a circular radius to aim.
- Release the mouse button to launch:
  - The farther you pull, the faster the launch.
  - Direction is opposite your pull vector (pull back to shoot forward).
- You have a limited number of shots (displayed in the UI).

### Objective

- Defeat all four enemies in Level 1 using the Fist of Resistance.
- Enemies are cartoon head icons placed on and around simple structures.
- When all four are defeated, the game:
  - Shows a **LEVEL CLEARED!** banner.
  - Pauses physics.
  - Provides a **Restart** button to replay the level.

### Losing (Optional Condition)

- You have a limited number of projectiles.
- If you use all shots and enemies still remain:
  - The game shows a **TRY AGAIN** banner.
  - A **Restart** button lets you replay the level.

---

## 3. Characters and Assets

All images are 100% fictional and generated procedurally using Phaser Graphics:

- Enemies (512×512 PNG-style textures, created at runtime):
  - Angry Boss — round chubby head, angry eyebrows, red cheeks, neat hair.
  - Shadow Goblin — dark skin, pointy ears, sharp grin, glowing yellow eyes.
  - Weird Thinker — big round head, empty stare, tiny “o” mouth, messy hair and a small “…” bubble.
  - Grandpa Elder — white fluffy hair, beard and mustache, glasses, wrinkled cartoon lines.

- Projectile:
  - Fist of Resistance — a stylized clenched fist icon used as the launched projectile.

- Background:
  - Flat, light sky with a few simple hills and a ground strip.

- Structures (blocks):
  - Wooden blocks — medium mass, decent for stacking and knocking.
  - Steel blocks — heavy blocks for sturdy bases.
  - Document boxes — light blocks that scatter easily, good for chain reactions.
  - Narrow platform — used as a hanging platform.

Textures are created in `PreloadScene` using Phaser's `Graphics` object and stored in memory using the texture manager.

---

## 4. Level 1 Layout (Overview)

- Slingshot:
  - Positioned on the left side of the world.
  - Fist projectile is dragged inside a radius and launched on release.
  - A tension line is drawn while dragging.

- Structures and enemy placement:
  - Angry Boss:
    - At the top of a stacked wooden tower (most challenging).
  - Shadow Goblin:
    - On a static hanging platform above ground level.
  - Weird Thinker:
    - On ground level, behind a couple of document boxes.
  - Grandpa Elder:
    - On a middle shelf of a tower built with steel and wood blocks.

- Physics:
  - Uses MatterJS via Phaser's internal Matter integration.
  - Ground and blocks are Matter bodies.
  - Projectile and enemies are Matter physics bodies (circular).

---

## 5. Effects and Polish

- Slingshot and projectile:
  - Tension line drawn from anchor to projectile while dragging.
  - Projectile trail composed of small fading circle sprites while it moves.

- Impact effects:
  - Slight slow motion when the fist hits something with strong force.
  - Camera shake on strong impacts.
  - Particle bursts for impactful collisions.

- Enemy defeat effects:
  - Angry Boss — red particle burst.
  - Shadow Goblin — yellow glow-like burst.
  - Weird Thinker — floating “...” bubble that rises and fades.
  - Grandpa Elder — glasses sprite flies off and fades out, with a particle burst.

- Win / Lose:
  - All enemies defeated:
    - Physics paused.
    - “LEVEL CLEARED!” text shown.
    - Restart button available.
  - Shots exhausted with enemies remaining (optional lose condition):
    - Physics paused.
    - “TRY AGAIN” text shown.
    - Restart button available.

---

## 6. File Structure

The project follows this structure:

```text
.
├─ index.html
├─ package.json
├─ vite.config.js
├─ README.md
└─ src
   ├─ main.js
   ├─ scenes
   │  ├─ PreloadScene.js
   │  └─ GameScene.js
   └─ assets
      ├─ icons
      │  └─ .gitkeep
      └─ background
         └─ .gitkeep
```

### Key files

- `index.html`
  - Minimal HTML shell that includes the game and mounts it into `#game-container`.

- `package.json`
  - Project metadata and dependency definitions.
  - Scripts:
    - `npm run dev` – start Vite dev server.
    - `npm run build` – build for production.
    - `npm run preview` – preview built files.

- `vite.config.js`
  - Vite configuration (entry is `src/main.js`).

- `src/main.js`
  - Creates the Phaser game using:
    - `PreloadScene` (asset generation and loading).
    - `GameScene` (core gameplay).

- `src/scenes/PreloadScene.js`
  - Generates all placeholder PNG-style textures with Phaser Graphics:
    - Background landscape.
    - Fist projectile.
    - Four enemy head icons.
    - Block types (wood, steel, document box, platform).
    - Particle circles, glasses sprite, projectile trail.
  - Immediately transitions to `GameScene` once setup is complete.

- `src/scenes/GameScene.js`
  - Configures the MatterJS physics world.
  - Creates:
    - Ground and world bounds.
    - Level blocks and platforms.
    - Four enemies with unique defeat logic.
    - Slingshot mechanics (drag, tension line, release).
    - Projectile trail, slow-motion impact, and camera shake.
    - Enemy defeat logic and health system (based on impact force).
    - Win and lose overlays with restart buttons.
  - Manages UI overlays for:
    - Enemies remaining.
    - Shots left.

- `src/assets/`
  - Present to match the requested folder structure.
  - No external images are required because all visual assets are generated at runtime.

---

## 7. Modifying the Game

You can easily tweak the game:

- Change physics:
  - Gravity or other MatterJS options in `src/main.js` (game config).
- Adjust slingshot:
  - Anchor position, radius, power multiplier, etc. in `GameScene.createSlingshot()` and related methods.
- Edit level layout:
  - Block and enemy positions inside `GameScene.createLevelLayout()`.
- Adjust difficulty:
  - Enemy HP and impact thresholds in `GameScene.damageEnemy()`.
  - Number of shots (`this.projectilesLeft` in the `GameScene` constructor).

Because everything is generated programmatically, it is straightforward to adjust visuals and layouts purely in code.