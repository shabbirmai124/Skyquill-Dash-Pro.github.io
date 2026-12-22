# 🪶 Skyquill Dash Pro

<p align="center">
  <img src="./src/assets/images/skyquill_hero_banner_1797954131280.jpg" alt="Skyquill Dash Pro Hero Banner — Azure Swift soaring between floating sky-pylons" width="100%" />
</p>

<p align="center">
  <strong>An original, high-craft HTML5 Canvas arcade sky-runner by Md Shabbir Mia.</strong><br/>
  Tap to boost · Glide through floating sky-pylons · Collect star-crystal tokens · Master four scenic worlds · Unlock 8 realistic glider skins.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Canvas-HTML5%2060%20FPS-0ea5e9?style=for-the-badge" alt="HTML5 Canvas 60 FPS" />
  <img src="https://img.shields.io/badge/Audio-Procedural%20Web%20Audio-14b8a6?style=for-the-badge" alt="Procedural Web Audio" />
  <img src="https://img.shields.io/badge/Physics-Fixed%20Timestep%20Euler-f59e0b?style=for-the-badge" alt="Fixed Timestep Physics" />
  <img src="https://img.shields.io/badge/Tests-8%2F8%20Passing-22c55e?style=for-the-badge" alt="Tests Passing" />
</p>

---

## 📖 Table of Contents

1. [Overview](#-overview)
2. [Gameplay & HUD Anatomy](#-gameplay--hud-anatomy)
3. [Four Scenic Worlds](#-four-scenic-worlds)
4. [8 Bespoke Courier Skins](#-8-bespoke-courier-skins)
5. [Controls & Difficulty Modes](#-controls--difficulty-modes)
6. [Physics & Collision Architecture](#-physics--collision-architecture)
7. [Progression, Medals, Combos & Achievements](#-progression-medals-combos--achievements)
8. [Visual Realism & Recent Bug Fixes](#-visual-realism--recent-bug-fixes)
9. [Project Structure](#-project-structure)
10. [How to Run Locally & Test](#-how-to-run-locally--test)
11. [License & Credits](#-license--credits)

---

## 🌟 Overview

**Skyquill Dash Pro** puts you in command of a swift aerial courier soaring through towering sky-pylon corridors. Every element in the game is drawn procedurally in real time on HTML5 Canvas—from layered plumage, feathered wings, brass aviator goggles, and velocity-reactive cloth scarves to volumetric clouds, true crescent moonlight, beveled alloy pylons, and faceted star-crystal tokens.

Unlike minimal endless runners, Skyquill Dash Pro delivers a complete arcade experience:

- **Realistic Procedural Graphics** — Dynamic lighting, aerial perspective haze, crepuscular sunbeams, articulated multi-feather wings, glowing energy cores, and soft radial dust puffs.
- **Deterministic 60 Hz Physics** — Semi-implicit Euler integration with quadratic air drag, critically damped squash-and-stretch springs, hitstop impact freeze frames, and quadratic trauma² camera shake.
- **Four Distinct Scenic Worlds** — Switch anytime between *Sunlit Citadel*, *Midnight Skyline*, *Deep Nebula*, and *Autumn Pines*—each with bespoke parallax layers and atmospheric effects.
- **8 Unlockable Courier Skins** — Earn star-crystal tokens during flights, combos, achievements, and daily rewards to unlock skins with unique trails, lightning arcs, crowns, and cyber-visors.
- **Zero-Sample Procedural Audio** — Built-in Web Audio API synthesizer generates wind boosts, pentatonic crystal chimes, impact thuds, and an upbeat looping soundtrack with cached noise buffers.
- **Offline-Ready PWA** — Includes Web App Manifest and Service Worker caching for smooth desktop and mobile play.

---

## 🎯 Gameplay & HUD Anatomy

<p align="center">
  <img src="./docs/images/gameplay-hud-guide.svg" alt="Skyquill Dash Pro Gameplay HUD and Hitbox Anatomy Diagram" width="100%" />
</p>

During each run:
- Clear **Sky-Pylons** to increment your score and chain **Combo Streaks** within the `2.1s` pass window.
- Gather **Star-Crystal Tokens** hovering inside pylon gaps (`55%` spawn chance per pylon, synced bobbing hitbox).
- Enjoy a **forgiving circular hitbox** (`radius = 16 px` minus `2.5 px` inset = `13.5 px` effective collision radius) checked accurately against both the pylon shafts and beveled collar overhangs.
- Use the optional **Continue / Revive** system (`1` per run once score reaches `3+`) which clears nearby pylons within `160 px`, grants `1.5 s` of blinking invulnerability, and awards `+20` bonus coins.

---

## 🌍 Four Scenic Worlds

Every world features multi-layered parallax scenery, atmospheric haze, wind streaks, custom sky-pylon materials, and unique ambient particles.

### 1. Sunlit Citadel (`day`)
<p align="center">
  <img src="./src/assets/images/world_sunlit_citadel_1797954131740.jpg" alt="Sunlit Citadel World — Bright daytime sky, alpine peaks, and teal sky-pylons" width="100%" />
</p>

- **Atmosphere**: Azure-to-golden-horizon gradient, glowing sun halo with drifting crepuscular rays, volumetric layered cumulus clouds, snow-capped alpine peaks, and emerald foothills.
- **Pylons**: Slate-and-teal architectural steel columns with glowing aqua beacons.

### 2. Midnight Skyline (`night`)
<p align="center">
  <img src="./src/assets/images/world_midnight_skyline_1797954132382.jpg" alt="Midnight Skyline World — Crescent moon, twinkling stars, and glowing city skyscrapers" width="100%" />
</p>

- **Atmosphere**: Deep sapphire twilight sky, faint shimmering aurora ribbon, twinkling starfield with diffraction cross-flares, cratered translucent crescent moon, and smooth scrolling two-layer city skyline with lit windows and blinking red rooftop aviation beacons.
- **Pylons**: Navy alloy towers lit with vivid sky-blue neon core strips.

### 3. Deep Nebula (`space`)
<p align="center">
  <img src="./src/assets/images/world_deep_nebula_1797954132625.jpg" alt="Deep Nebula World — Violet cosmic nebula, asteroids, and glass dome helmet" width="100%" />
</p>

- **Atmosphere**: Multi-stop cosmic indigo-magenta-cyan nebula clouds, colorful multi-depth twinkling stars, rim-lit rotating cratered asteroids, and a **reflective transparent glass helmet dome** worn automatically by your courier.
- **Pylons**: Obsidian-and-amethyst orbital towers pulsing with violet plasma cores.

### 4. Autumn Pines (`forest`)
<p align="center">
  <img src="./src/assets/images/world_autumn_pines_1797954133164.jpg" alt="Autumn Pines World — Golden sunset, misty mountain ridges, and falling autumn leaves" width="100%" />
</p>

- **Atmosphere**: Burnt-sienna golden sunset sky, giant low glowing sun with valley god-rays, rolling misty mountain ridges, two-layer scrolling pine forests, and fluttering veined crimson/gold autumn leaves.
- **Pylons**: Dark timber-and-brass architectural columns with warm amber core lighting.

---

## 🦅 8 Bespoke Courier Skins

<p align="center">
  <img src="./src/assets/images/glider_skins_showcase_1797954136347.jpg" alt="All 8 Skyquill Dash Pro Glider Skins flying in V-formation" width="100%" />
</p>

<p align="center">
  <img src="./docs/images/skins-roster-table.svg" alt="Skyquill Dash Pro Skins Roster Costs and Effects" width="100%" />
</p>

| Skin Name | Cost | Primary Palette | Scarf / Accent | Special Visual Trait |
| :--- | :---: | :--- | :--- | :--- |
| **Azure Swift** | Free | Teal `#14b8a6` | Coral `#fb7185` | Default realistic courier |
| **Crimson Kite** | 50 | Crimson `#f43f5e` | Gold `#fde047` | Fierce aviator brow |
| **Storm Gull** | 100 | Cobalt `#3b82f6` | Cyan `#38bdf8` | High-contrast wing tips |
| **Sunset Finch** | 180 | Amber `#fb923c` | Violet `#a78bfa` | Dusk-lit warm plumage |
| **Night Falcon** | 250 | Slate `#334155` | Neon Cyan `#38bdf8` | Glowing cyber-visor + shadow mist trail |
| **Tempest Bolt** | 350 | Volt Lime `#a3e635` | Aqua `#22d3ee` | Live electric lightning arcs + sparks |
| **Solar Monarch** | 400 | Gold `#f59e0b` | Crimson `#ef4444` | Jeweled royal crown (ruby & sapphires) |
| **Aurora Prism** | 600 | Iridescent HSL | Shifting Rainbow | Color-shifting plumage + prism trail |

---

## 🎮 Controls & Difficulty Modes

### Controls
| Input | Action |
| :--- | :--- |
| **Tap / Click** (canvas area) | Boost / Flap upward |
| **`Space` / `ArrowUp` / `W`** | Boost / Flap upward (edge-triggered, no repeat spam) |
| **`P` / `Escape`** | Pause / Resume game |
| **`Tab`** | Standard keyboard focus navigation (does not accidentally jump) |

### Difficulty Modes
| Mode | Scroll Speed | Pylon Gap | Pylon Spacing | Max Gap Delta |
| :--- | :---: | :---: | :---: | :---: |
| **Easy (`beginner`)** | `105 px/s` | `186 px` | `235 px` | `130 px` |
| **Normal (`normal`)** | `138 px/s` | `150 px` | `224 px` | `155 px` |
| **Hard (`hard`)** | `178 px/s` | `124 px` | `215 px` | `165 px` |

Every spawned pylon height is constrained mathematically using the courier's horizontal transit time and gravity drop bound so **no pipe pair is ever physically impossible**.

---

## 🧮 Physics & Collision Architecture

<p align="center">
  <img src="./docs/images/physics-trajectory.svg" alt="Skyquill Dash Pro Fixed-Timestep Physics and Ballistic Jump Arc" width="100%" />
</p>

- **Fixed-Timestep Accumulator (`1/60 s`)**: Clamps `rawDt` to `0.05 s` and caps substeps at `5` so tab switches or frame drops never cause tunneling.
- **Kinematics**: Semi-implicit Euler integration with quadratic aerodynamic drag `a_drag = -k · v · |v|` (`k = 0.00035`), gravity `920 px/s²`, flap impulse `-330 px/s`, and terminal fall speed `540 px/s`.
- **Volume-Preserving Squash & Stretch**: Damped harmonic oscillator (`k = 240`, `c = 18`) enforces `scaleX = 1 / scaleY` for crisp, organic wing beats.
- **Exact Collision Detection**: Closest-point **Circle-vs-AABB** checks for both pylon shafts and lip overhangs, plus circle-vs-circle pickup for bobbing star-crystal tokens.

---

## 🏆 Progression, Medals, Combos & Achievements

<p align="center">
  <img src="./docs/images/progression-architecture.svg" alt="Skyquill Dash Pro Progression Loops and Modular ES6 Architecture" width="100%" />
</p>

### 10 Unlockable Achievements
| Achievement | Condition | Coin Reward |
| :--- | :--- | :---: |
| **First Flight** | Score 5 points | `+20` |
| **Bronze Wing** | Score 15 points | `+50` |
| **Silver Wing** | Score 35 points | `+100` |
| **Gold Wing** | Score 75 points | `+200` |
| **Sky Centurion** | Score 100 points | `+500` |
| **Horizon Legend** | Score 200 points | `+1000` |
| **Token Hunter** | Collect 100 total coins | `+150` |
| **Sky Baron** | Collect 500 total coins | `+400` |
| **Combo Ace** | Reach a 3x combo | `+75` |
| **Veteran Pilot** | Play 50 total games | `+250` |

### Additional Retention Features
- **Daily Reward**: Claim `+30 coins` every 24 hours.
- **Local Leaderboard**: Automatically ranks and persists your Top 10 scores with date in `localStorage`.
- **Simulated Ad & Store Preview**: Includes demo rewarded ads (`+50` coins or revive) and a cosmetic sandbox checkout preview (no real money is ever charged).
- **Score Sharing**: Shares or copies your exact final run score using Web Share API with clipboard fallback.

---

## 🛠 Visual Realism & Recent Bug Fixes

### Realistic Visual Upgrades
- **Sky-Courier (`birdRenderer.js`)**: Layered volumetric plumage shading, subtle chest feather arcs, articulated multi-feather wing (4 fanned primary feathers + covert shoulder cap + back wing depth), individually shaded forked swallowtail blades, leather-strapped riveted brass aviator goggles with glass glare & catchlights, curved shaded beak with nostril slit, and multi-segment flowing cloth scarf.
- **Four Worlds (`background.js`)**: Volumetric cumulus clouds with sunlit tops and cool undersides, atmospheric aerial perspective haze, drifting crepuscular sunbeams, true translucent cratered crescent moon, blinking rooftop aviation beacons, rim-lit cratered asteroids, wind streaks, and veined autumn leaves.
- **Sky-Pylons & Tokens (`entities.js`)**: Beveled metallic/stone shading with sunlit rim highlight, recessed glowing energy cores, bolted cross-ribs, ambient occlusion shadow under collar caps, and faceted rotating diamond star-crystals with radial halos.
- **Particles (`particles.js`)**: Tapered quill feathers with rachis spines and gentle leaf-like flutter, soft radial air-puff billows, and glowing star/spark bursts.

### Bugs Fixed
1. **Static Parallax Bug (`background.js`)**: Night city skylines, Forest mountains, and Forest pine ridges previously passed `0` for scroll offset and used screen-space hashes. Fixed to use continuous world-space scroll distances and deterministic world-indexed hashing.
2. **Opaque Moon Cutout (`background.js`)**: Night crescent moon previously painted a flat `#112046` circle over the sky gradient. Fixed with a true transparent `destination-out` offscreen cutout.
3. **Coin Hitbox Desync (`entities.js`)**: Star-crystal tokens visually bobbed vertically while collision checked a static Y coordinate. Synced via `getCoinWorldY()`.
4. **Uncancelled Timers & Revive State (`main.js`)**: Stored and cancelled collision audio/delay timers on restart or quit; guarded `doRevive()` against invalid states, cleared held inputs, reset `hitstopTimer`/`lastFrameTime`, and included the `+20` revive bonus in `coinsEarned`.
5. **Ad & Payment Double-Click / Overlay Leaks (`ui.js`)**: Added `_adActive` and `_isProcessingPayment` guards, stored cancelable timeout IDs, hid all overlays on `showScreen()`, cancelled overlapping score count-up animations, stored `_lastFinalScore` for accurate sharing, and added `disabled` attribute handling on the daily reward button.
6. **Leaderboard HTML Safety (`ui.js`)**: Switched leaderboard row rendering from `innerHTML` to `textContent`.
7. **Keyboard Accessibility Bug (`input.js`)**: Removed `Tab` from jump keys so tabbing through UI elements never triggers unintended starts or jumps.
8. **Duplicate Coin Label (`index.html`)**: Replaced redundant `"Coins:"` text labels next to `"COINS"` headers with the coin icon element.
9. **Audio Buffer GC Churn (`audio.js`)**: Cached reusable white-noise `AudioBuffer` instances once during initialization.
10. **Asset Fallback 404 (`server.js`)**: Requests for missing static files with extensions now properly return HTTP `404` instead of HTML.
11. **Hero Canvas Framing (`ui.js`)**: Tuned menu hero courier scale to `1.42` so crown, scarf, and wing tips render cleanly without clipping.

---

## 📁 Project Structure

```text
├── index.html                  # App shell, HUD, screens, modals, PWA hooks
├── server.js                   # Express static server (port 3000) with 404 handling
├── sw.js                       # Service Worker offline cache
├── manifest.json               # PWA Web App Manifest
├── favicon.svg                 # Custom vector Skyquill icon
├── package.json                # Scripts: dev, start, test, lint, build
├── assets/
│   └── index-spGK1_-Q.css      # Glassmorphism UI styles & responsive layout
├── src/
│   ├── assets/images/          # 6 generated photorealistic artwork banners
│   └── game/
│       ├── main.js             # Game loop, state machine, timers & orchestration
│       ├── config.js           # Single source of truth: physics, skins, worlds, goals
│       ├── physics.js          # Fixed-timestep Euler kinematics & Circle-vs-AABB
│       ├── physics.test.js     # 8 automated Node.js unit tests
│       ├── birdRenderer.js     # Realistic procedural sky-courier & skin flourishes
│       ├── background.js       # 4 realistic parallax worlds & true crescent moon
│       ├── entities.js         # Bird, Sky-Pylons, Star-Crystal tokens & spawner
│       ├── particles.js        # Pooled feathers, soft dust puffs, sparks & shake
│       ├── audio.js            # Zero-sample Web Audio synthesizer & cached buffers
│       ├── input.js            # Keyboard, mouse & touch input manager
│       ├── storage.js          # LocalStorage persistence, achievements & daily timer
│       └── ui.js               # HUD, modals, shop, leaderboard & toast alerts
└── docs/
    └── images/                 # 4 crisp vector SVG guides & technical diagrams
```

---

## 🚀 How to Run Locally & Test

```bash
# 1. Install dependencies
npm install

# 2. Start the local server on http://localhost:3000
npm run dev

# 3. Run unit tests, syntax lint, and build verification
npm test
npm run lint
npm run build
```

---

## 📄 License & Credits

Created by **Md Shabbir Mia** · © 2026 All Rights Reserved.  
See [`LICENSE`](./LICENSE) for full license terms.
