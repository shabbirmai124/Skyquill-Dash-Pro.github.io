# Skyquill Dash

**For Online Play: [https://shabbirmai124.github.io/Skyquill-Dash-Pro.github.io/](https://shabbirmai124.github.io/Skyquill-Dash-Pro.github.io/)**

**Skyquill Dash** is an original HTML5 Canvas sky-courier arcade game crafted by **Md Shabbir Mia**. Pilot your winged courier through glowing sky-pylons across four parallax worlds, chain combo multipliers, collect diamond sky-crystals, unlock eight procedurally rendered courier skins, chase ten achievements, and compete on your persistent local leaderboard—all with zero external game-engine dependencies and full offline PWA support.

<p align="center">
  <img src="./assets/gallery/01_main_menu.png" alt="Skyquill Dash live main menu screen" width="46%" />
  &nbsp;&nbsp;
  <img src="./assets/gallery/03_sunlit_citadel.png" alt="Skyquill Dash live gameplay in Sunlit Citadel" width="46%" />
</p>

---

## Table of Contents

- [Features](#features)
- [Real Game Screenshots (10 Live Captures)](#real-game-screenshots-10-live-captures)
- [Controls](#controls)
- [Difficulty Modes](#difficulty-modes)
- [Worlds & Themes](#worlds--themes)
- [Courier Skins (All 8)](#courier-skins-all-8)
- [Combo System, Medals & Achievements](#combo-system-medals--achievements)
- [Physics, Rendering & Engine Architecture](#physics-rendering--engine-architecture)
- [Audio & Persistence](#audio--persistence)
- [Built With (Tech Stack)](#built-with-tech-stack)
- [Complete File Map](#complete-file-map)
- [How to Run Locally](#how-to-run-locally)
- [Testing, Linting & Build Verification](#testing-linting--build-verification)
- [License](#license)

---

## Features

- **100% Original Sky-Courier Identity** — Custom-drawn canvas sprites (`birdRenderer.js`), volumetric sky-pylons (`entities.js`), procedural parallax horizons (`background.js`), custom SVG favicon, and Web Audio sound synthesizer (`audio.js`).
- **Tactile Fixed-Timestep Physics** — 60 Hz deterministic simulation (`FIXED_DT = 1/60`) with semi-implicit Euler integration, quadratic air drag, analytical jump apex tuning, squash-and-stretch spring dynamics, hit-stop freeze frames, and trauma² camera shake.
- **Volumetric Visual Polish** — Altitude-reactive ground contact shadows, vortex shockwave rings on boost/score, volumetric pylon beacon light fields, floating world-space score/combo/crystal popups, combo speed lines, and atmospheric vignette.
- **4 Distinct Parallax Worlds** — *Sunlit Citadel* (Day), *Midnight Skyline* (Night), *Deep Nebula* (Space), and *Autumn Pines* (Forest), each with unique skies, horizon landmarks, particle atmospheres, and glowing pylon palettes.
- **8 Procedural Courier Skins** — Unlockable using earned sky-crystals, including visor optics, fierce brows, storm lightning arcs, a monarch crown, and shimmering aurora light trails.
- **3 Balanced Difficulty Modes** — *Beginner*, *Normal*, and *Hard*, with kinematically verified reachability bounds so generated gaps are always fair and passable.
- **Combo & Revive Systems** — Chain clears within a `2100 ms` window for up to `3x` score multiplier and `+3` bonus coins; optional 1-time continue revive with `1.5 s` invulnerability and `160 px` obstacle clearance.
- **10 Achievements, Medals & Daily Rewards** — Track bronze/silver/gold medals, earn coin rewards across 10 milestones, claim a daily bonus of `30` coins, and climb your top-10 local leaderboard.
- **Procedural Web Audio Synthesizer** — Real-time synthesized flap whooshes, score chimes, combo harmonies, crystal pickups, impact thuds, and optional chiptune background music with independent SFX/music toggles.
- **PWA & Zero-Database Persistence** — Progressive Web App manifest + Service Worker (`sw.js`) for offline caching, automatic LocalStorage state persistence (`skyquill_dash_save_data`), and mobile-first responsive touch controls.
- **Simulated In-App Store Flow** — Coin pack preview UI for testing the shop unlock experience locally (no real payments, cards, or external billing credentials).

---

## Real Game Screenshots (10 Live Captures)

Every image below is a **real screenshot captured directly from the live running Skyquill Dash app** (`476×634` game viewport).

### 1. Main Menu & Hero Courier
<p align="center">
  <img src="./assets/gallery/01_main_menu.png" alt="01 - Skyquill Dash Main Menu with animated Azure Swift hero, best score, coins, daily reward, and navigation buttons" width="380" />
</p>

Shows the animated **Azure Swift** courier preview, **Best Score / Coins** stats card (`42` / `640`), Daily Reward and bonus triggers, and navigation buttons for **Play**, **Skins**, **Awards**, **Ranks**, and **Config**.

### 2. Ready Screen (Sunlit Citadel)
<p align="center">
  <img src="./assets/gallery/02_ready_screen.png" alt="02 - Ready state before first flap with TAP OR PRESS SPACE prompt" width="380" />
</p>

The calm pre-flight launch state displaying volumetric sunbeams, layered clouds, rolling coastal hills, the hovering courier, active HUD counters (`SCORE 0`, `COINS 640`), and the `TAP OR PRESS SPACE to start flying` prompt.

### 3. Live Gameplay — Sunlit Citadel (Day World)
<p align="center">
  <img src="./assets/gallery/03_sunlit_citadel.png" alt="03 - Live gameplay in Sunlit Citadel showing cyan sky-pylons, diamond crystal pickup, vortex ring, and ground shadow" width="380" />
</p>

Active flight through the **Sunlit Citadel** sky-lane featuring teal-trimmed slate pylons with glowing energy cores, a collectible diamond crystal token, vortex shockwave ring, altitude-reactive contact shadow, and live HUD (`SCORE 12`).

### 4. Live Gameplay — Midnight Skyline (Night World)
<p align="center">
  <img src="./assets/gallery/04_midnight_skyline.png" alt="04 - Midnight Skyline night theme with Night Falcon cyber-visor skin and 2x combo badge" width="380" />
</p>

The nocturnal **Midnight Skyline** city horizon under a glowing crescent moon, showcasing the **Night Falcon** skin with neon visor optics, cobalt-blue neon pylons, and an active **`2x COMBO`** multiplier badge.

### 5. Live Gameplay — Deep Nebula (Space World)
<p align="center">
  <img src="./assets/gallery/05_deep_nebula.png" alt="05 - Deep Nebula space world with Aurora Prism skin, asteroids, violet plasma pylons, and 3x combo" width="380" />
</p>

High-altitude cosmic flight inside **Deep Nebula** with rotating cratered asteroids, violet plasma pylons, the **Aurora Prism** skin (helmet dome & northern-lights trail), and maximum **`3x COMBO`** momentum.

### 6. Live Gameplay — Autumn Pines (Forest World)
<p align="center">
  <img src="./assets/gallery/06_autumn_pines.png" alt="06 - Autumn Pines dusk forest theme with Sunset Finch skin, golden sunset, falling leaves, and 2x combo" width="380" />
</p>

Golden-hour flight through **Autumn Pines**, featuring dusk pine silhouettes, fluttering autumn leaves, warm lantern-cored wooden pylons, the **Sunset Finch** courier skin, and a live **`2x COMBO`** streak.

### 7. Skins Shop Modal
<p align="center">
  <img src="./assets/gallery/07_skins_shop.png" alt="07 - Skins Shop modal listing procedural courier skins with equip states" width="380" />
</p>

The in-game **Skins Shop** displaying live procedural sprite previews for *Azure Swift*, *Crimson Kite*, *Storm Gull*, and *Sunset Finch*, along with `EQUIP` / `ON` state badges and coin bundle cards.

### 8. Achievements Modal
<p align="center">
  <img src="./assets/gallery/08_achievements.png" alt="08 - Achievements modal showing unlocked and locked milestones with coin rewards" width="380" />
</p>

The **Achievements** tracker showing unlocked milestones (*First Flight +20*, *Bronze Wing +50*, *Silver Wing +100*) highlighted in gold and locked high-tier challenges (*Gold Wing +200*, *Sky Centurion +500*, *Horizon Legend +1000*).

### 9. Settings & World Config Modal
<p align="center">
  <img src="./assets/gallery/09_settings.png" alt="09 - Settings modal with SFX and music toggles, theme selector, difficulty selector, and Reset Progress" width="380" />
</p>

The **Settings** overlay providing independent **Sound Effects (SFX)** and **Chiptune Music** toggles, instant **Theme** switching (*Day*, *Night*, *Space*, *Forest*), **Difficulty** selection (*Easy*, *Normal*, *Hard*), and a safe **Reset Progress** control.

### 10. Game Over & Silver Medal Summary
<p align="center">
  <img src="./assets/gallery/10_gameover_medal.png" alt="10 - Game Over screen awarding 2nd place Silver medal with score 42, best 42, and +18 coins" width="380" />
</p>

Post-run **Game Over** panel featuring the awarded **Silver (`2nd`) Medal**, final score (`42`), personal best (`42`), earned run coins (`+18`), and instant **Play Again**, **Share**, and **Menu** actions.

---

## Controls

| Action | Desktop | Mobile / Touch |
| --- | --- | --- |
| **Start / Boost (Flap)** | `Space`, `ArrowUp`, `W`, or **Left Click** | **Tap** anywhere on the game canvas |
| **Navigate Menus / Modals** | **Click** UI buttons | **Tap** UI buttons |
| **Pause / Close Modal** | Click `×` button in active modal | Tap `×` button in active modal |

> Input handling lives in `src/game/input.js` and prevents default browser scrolling on `Space`/`ArrowUp` and double-tap zoom quirks on mobile viewports.

---

## Difficulty Modes

Configured in `src/game/config.js` (`GAME_CONFIG.DIFFICULTIES`), every mode passes kinematic reachability tests so consecutive gap shifts remain fair:

| Mode | Key | Pylon Speed | Gap Height | Horizontal Spacing | Max Gap Delta |
| --- | --- | --- | --- | --- | --- |
| **Beginner** (`Easy`) | `beginner` | `105 px/s` | `186 px` | `235 px` | `130 px` |
| **Normal** | `normal` | `138 px/s` | `150 px` | `224 px` | `155 px` |
| **Hard** | `hard` | `178 px/s` | `124 px` | `215 px` | `165 px` |

---

## Worlds & Themes

Four selectable themes defined in `src/game/config.js` (`GAME_CONFIG.THEMES`) and rendered procedurally in `src/game/background.js` and `src/game/entities.js`:

| Theme Key | World Name | Sky Gradient | Pylon Core Glow | Ground Accent | Ambient Elements |
| --- | --- | --- | --- | --- | --- |
| `day` | **Sunlit Citadel** | `#38bdf8` → `#e0f2fe` | `#5eead4` (teal) | `#0d9488` | Layered clouds & sunbeams |
| `night` | **Midnight Skyline** | `#090d24` → `#1e293b` | `#7dd3fc` (ice blue) | `#38bdf8` | Twinkling stars, moon & skyline |
| `space` | **Deep Nebula** | `#05001c` → `#2e1065` → `#831843` | `#f0abfc` (violet) | `#e879f9` | Rotating cratered asteroids |
| `forest` | **Autumn Pines** | `#c2410c` → `#fdba74` | `#fde68a` (lantern gold) | `#b45309` | Pine ridges & fluttering leaves |

---

## Courier Skins (All 8)

All eight skins are procedurally drawn in `src/game/birdRenderer.js` from palettes and flags in `src/game/config.js`:

| ID | Name | Cost | Primary / Accent / Scarf | Special Visual Trait | Description |
| --- | --- | --- | --- | --- | --- |
| `azure` | **Azure Swift** | `0` (Free) | `#14b8a6` / `#0f766e` / `#fb7185` | Default starter courier | Nimble courier with a coral scarf. |
| `crimson` | **Crimson Kite** | `50` | `#f43f5e` / `#9f1239` / `#fde047` | `fierceBrow` | Built for fierce high-altitude runs. |
| `cobalt` | **Storm Gull** | `100` | `#3b82f6` / `#1d4ed8` / `#38bdf8` | Sleek storm palette | Slices effortlessly through crosswinds. |
| `coral` | **Sunset Finch** | `180` | `#fb923c` / `#c2410c` / `#a78bfa` | Dusk amber wings | Warm amber wings against dusk skies. |
| `obsidian` | **Night Falcon** | `250` | `#334155` / `#0f172a` / `#38bdf8` | `visorColor` + `hasShadowTrail` | Stealth glider with neon visor optics. |
| `volt` | **Tempest Bolt** | `350` | `#a3e635` / `#4d7c0f` / `#22d3ee` | `hasElectric` arcs | Crackles with static storm energy! |
| `gilded` | **Solar Monarch** | `400` | `#f59e0b` / `#b45309` / `#ef4444` | `hasCrown` | Crowned emblem of the sky-lanes. |
| `prism` | **Aurora Prism** | `600` | `#ffffff` / `#22d3ee` / `#f472b6` | `hasTrail` northern lights | Trails shimmering northern lights! |

---

## Combo System, Medals & Achievements

### Combo Multipliers
- **Combo Window:** `2100 ms` between pylon clears (`GAME_CONFIG.COMBO.WINDOW_MS`)
- **Multiplier Tiers:** `1x` → `1.5x` → `2x` → `3x`
- **Bonus Coins per Tier:** `+0`, `+1`, `+2`, `+3`

### Post-Run Medals
Evaluated in `src/game/physics.js` (`evaluateMedal`):
- **Bronze Wing (`3rd`):** Score `15+`
- **Silver Wing (`2nd`):** Score `35+`
- **Gold Wing (`1st`):** Score `75+`

### Achievements (All 10)

| ID | Title | Requirement | Type | Coin Reward |
| --- | --- | --- | --- | --- |
| `first_flight` | **First Flight** | Score 5 points | Score | `+20` |
| `bronze_medal` | **Bronze Wing** | Score 15 points | Score | `+50` |
| `silver_medal` | **Silver Wing** | Score 35 points | Score | `+100` |
| `gold_medal` | **Gold Wing** | Score 75 points | Score | `+200` |
| `centurion` | **Sky Centurion** | Score 100 points | Score | `+500` |
| `legend` | **Horizon Legend** | Score 200 points | Score | `+1000` |
| `collector` | **Token Hunter** | Collect 100 total coins | Coins | `+150` |
| `rich_courier` | **Sky Baron** | Collect 500 total coins | Coins | `+400` |
| `combo_king` | **Combo Ace** | Reach a 3x combo | Combo | `+75` |
| `veteran` | **Veteran Pilot** | Play 50 total games | Games | `+250` |

### Daily Reward & Revive
- **Daily Reward:** `+30` coins per claim (`DAILY_REWARD_AMOUNT: 30`)
- **Crystal Spawn Rate:** `55%` chance per pylon gap (`COIN_SPAWN_CHANCE: 0.55`, radius `9 px`)
- **Revive Continue:** Up to `1` per run (`5 s` countdown, `1.5 s` invulnerability, `160 px` clearance)
- **Leaderboard Capacity:** Top `10` local high scores (`LEADERBOARD_MAX_ENTRIES: 10`)

---

## Physics, Rendering & Engine Architecture

Core pure-simulation constants and helpers live in `src/game/config.js` and `src/game/physics.js` (zero DOM dependency, directly unit-tested with Node's built-in test runner):

| Parameter | Value | Purpose |
| --- | --- | --- |
| `CANVAS_WIDTH × CANVAS_HEIGHT` | `480 × 640 px` | Logical playfield (`GROUND_HEIGHT: 80 px`) |
| `FIXED_DT` | `1 / 60 s` | Deterministic physics tick |
| `MAX_FRAME_DT` / `MAX_SUBSTEPS` | `0.05 s` / `5` | Prevents tunneling after tab switches |
| `GRAVITY` | `920 px/s²` | Downward acceleration |
| `JUMP_VELOCITY` | `-330 px/s` | Flap impulse (apex ≈ `59.2 px` in `≈ 0.36 s`) |
| `MAX_FALL_SPEED` | `540 px/s` | Terminal velocity clamp |
| `AIR_DRAG` | `0.00035` | Quadratic velocity damping |
| `BIRD_RADIUS` / `HITBOX_INSET` | `16 px` / `2.5 px` | Forgiving circular hitbox for fair near-misses |
| `PIPE_WIDTH` / `PIPE_LIP_OVERHANG` | `72 px` / `4 px` | Sky-pylon shaft & bevelled energy lip cap (`24 px` tall) |
| `SQUASH_STIFFNESS` / `SQUASH_DAMPING` | `240` / `18` | Volume-preserving squash-and-stretch spring |
| `HITSTOP_SEC` | `0.055 s` | Brief impact freeze frame on collision |

### Key Rendering & Juice Features
- **Exact Circle-vs-AABB Collision:** Separate shaft and overhanging lip-cap checks (`circleIntersectsRect`, `checkPipeCollision`).
- **Kinematic Pitch Dynamics:** Noses up smoothly to `-0.44 rad` (`-25°`) on boost and pitches down to `+1.45 rad` (`+83°`) past `135 px/s` downward speed.
- **Trauma² Screen Shake:** Smooth non-linear impact decay (`stepTraumaShake`).
- **Particle & World-Space VFX (`particles.js`):** Feather/spark bursts, vortex shockwave rings, trail ribbons, and floating `+1`, `2x COMBO`, and crystal popups.
- **Visual Docs:** Additional architecture SVGs are bundled in `docs/images/` (`gameplay-hud-guide.svg`, `physics-trajectory.svg`, `progression-architecture.svg`, `skins-roster-table.svg`).

---

## Audio & Persistence

- **Procedural Web Audio (`src/game/audio.js`):** Generates all SFX (flap, score chime, combo chords, crystal pickup, click, collision, medal fanfare) and looping chiptune melody purely through the browser Web Audio API—zero large MP3 assets to download.
- **LocalStorage Save System (`src/game/storage.js`):** Persists settings, unlocked skins, active skin, high score, coins, daily claim timestamp, achievements, games played, and top-10 leaderboard under key `skyquill_dash_save_data`. Safe migration/fallback ensures corrupted saves never crash the app.

---

## Built With (Tech Stack)

- **Frontend:** Vanilla ES Modules (JavaScript), HTML5 Canvas 2D API, CSS3 Glassmorphism (`assets/index-spGK1_-Q.css`)
- **Typography:** Google Fonts (`Outfit` & `Press Start 2P`)
- **Audio:** Web Audio API procedural synthesizer
- **Storage & Offline:** `localStorage`, Web App Manifest (`manifest.json`), Service Worker (`sw.js`)
- **Server:** Node.js + Express (`^4.21.2`) serving static assets on port `3000` (`server.js`)
- **Testing:** Node.js built-in test runner (`node --test src/game/physics.test.js`)

---

## Complete File Map

```text
.
├── .gitignore
├── LICENSE
├── README.md
├── bun.lock
├── favicon.svg
├── index.html
├── manifest.json
├── metadata.json
├── package.json
├── robots.txt
├── server.js
├── sitemap.xml
├── sw.js
├── assets/
│   ├── index-spGK1_-Q.css
│   └── gallery/
│       ├── 01_main_menu.png
│       ├── 02_ready_screen.png
│       ├── 03_sunlit_citadel.png
│       ├── 04_midnight_skyline.png
│       ├── 05_deep_nebula.png
│       ├── 06_autumn_pines.png
│       ├── 07_skins_shop.png
│       ├── 08_achievements.png
│       ├── 09_settings.png
│       └── 10_gameover_medal.png
├── docs/
│   └── images/
│       ├── gameplay-hud-guide.svg
│       ├── physics-trajectory.svg
│       ├── progression-architecture.svg
│       └── skins-roster-table.svg
└── src/
    ├── assets/
    │   └── images/
    │       ├── glider_skins_showcase_1797954136347.jpg
    │       ├── skyquill_autumn_pines_1797955508080.jpg
    │       ├── skyquill_combo_action_1797955530251.jpg
    │       ├── skyquill_courier_skins_1797955529678.jpg
    │       ├── skyquill_crimson_challenge_1797955529913.jpg
    │       ├── skyquill_crystal_pickup_1797955530645.jpg
    │       ├── skyquill_deep_nebula_1797955508313.jpg
    │       ├── skyquill_hero_banner_1797954131280.jpg
    │       ├── skyquill_hero_banner_1797955507995.jpg
    │       ├── skyquill_midnight_skyline_1797955508317.jpg
    │       ├── skyquill_mobile_play_1797955528977.jpg
    │       ├── skyquill_sunlit_gameplay_1797955507366.jpg
    │       ├── world_autumn_pines_1797954133164.jpg
    │       ├── world_deep_nebula_1797954132625.jpg
    │       ├── world_midnight_skyline_1797954132382.jpg
    │       └── world_sunlit_citadel_1797954131740.jpg
    └── game/
        ├── audio.js
        ├── background.js
        ├── birdRenderer.js
        ├── config.js
        ├── entities.js
        ├── input.js
        ├── main.js
        ├── particles.js
        ├── physics.js
        ├── physics.test.js
        ├── storage.js
        └── ui.js
```

### File Descriptions

| Path | Role & Responsibility |
| --- | --- |
| `index.html` | App entry point, canvas container, HUD, UI overlay screens (Menu, Skins, Awards, Ranks, Settings, Game Over, Revive), SEO/OG meta tags, JSON-LD, and Service Worker registration. |
| `server.js` | Express static web server serving the game on `0.0.0.0:3000` (or `process.env.PORT`). |
| `package.json` | Project metadata (`skyquill-dash`), `express` dependency, and `dev`, `start`, `test`, `build`, `lint` scripts. |
| `manifest.json` | PWA web app manifest defining app name, icons, theme colors, and standalone display mode. |
| `sw.js` | Service Worker enabling offline asset caching and fast repeat loads. |
| `favicon.svg` | Custom original SVG icon for browser tabs, bookmarks, and PWA shortcuts. |
| `metadata.json` | Application name and summary metadata. |
| `robots.txt` / `sitemap.xml` | Search engine crawl rules and canonical sitemap configuration. |
| `.gitignore` | Excludes `node_modules`, `.venv/`, `venv/`, `env/`, `__pycache__/`, `*.pyc`, `build/`, `dist/`, `.DS_Store`, and `Thumbs.db`. |
| `bun.lock` | Lockfile snapshot present in workspace root. |
| `LICENSE` | MIT License (`Copyright (c) 2026 Md Shabbir Mia`). |
| `README.md` | Full project documentation, live screenshots, specs, architecture, and file map. |
| `assets/index-spGK1_-Q.css` | Production stylesheet for layout, glassmorphic modals, HUD counters, animations, and responsive breakpoints. |
| `assets/gallery/01_main_menu.png` – `10_gameover_medal.png` | **10 real gameplay & UI screenshots** captured directly from the live running game. |
| `docs/images/*.svg` | Vector reference diagrams for HUD layout, physics trajectory, progression architecture, and skin roster. |
| `src/assets/images/*.jpg` | Legacy concept art assets retained in repo history (unused at runtime; README uses live captures from `assets/gallery/`). |
| `src/game/config.js` | Single source of truth for canvas dimensions, physics constants, 3 difficulties, 4 themes, 8 skins, 10 achievements, combos, coin bundles, and rewards. |
| `src/game/physics.js` | Pure deterministic simulation logic: fixed-timestep accumulator, semi-implicit Euler + drag, squash-stretch spring, Circle-vs-AABB collision, reachability generator, combo/medal evaluators, and trauma² shake. |
| `src/game/physics.test.js` | 8 automated unit tests validating timestep clamping, jump apex, terminal velocity, squash-stretch volume, lip-cap collision, pickups, reachability bounds, and combo/medal/shake math. |
| `src/game/main.js` | Core game loop orchestrator coordinating state transitions, rendering layers, contact shadows, combo speed lines, vignette, popups, hit-stop, and revive flow. |
| `src/game/birdRenderer.js` | Procedural HTML5 Canvas renderer for all 8 courier skins (wing articulation, coral scarves, fierce brow, neon visor, electric arcs, monarch crown, aurora trail). |
| `src/game/entities.js` | Sky-pylon and diamond crystal entity pool, volumetric beacon light fields, scrolling, spawning, and reset management. |
| `src/game/background.js` | Multi-layer parallax horizon renderer for Sunlit Citadel, Midnight Skyline, Deep Nebula, and Autumn Pines. |
| `src/game/particles.js` | Object-pooled particle engine for feather/spark bursts, ambient dust, vortex shockwave rings, and floating world-space score/combo popups. |
| `src/game/audio.js` | Procedural Web Audio API sound effect and looping chiptune music synthesizer. |
| `src/game/input.js` | Unified keyboard, mouse, and mobile touch input handler with scroll/zoom suppression. |
| `src/game/storage.js` | LocalStorage persistence manager (`skyquill_dash_save_data`) handling save loading, validation, skin unlocks, achievements, daily rewards, and leaderboard sorting. |
| `src/game/ui.js` | DOM controller binding HUD counters, toast notifications, animated hero preview, skins shop, achievements list, leaderboard, settings toggles, simulated store preview, share modal, and game-over screen. |

---

## How to Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher (recommended v20+)

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/shabbirmai124/Skyquill-Dash-Pro.github.io.git
cd Skyquill-Dash-Pro.github.io

# 2. Install dependencies
npm install

# 3. Start the local Express server
npm start
```

Open **`http://localhost:3000`** in your browser. No API keys, database setup, or environment variables are required.

---

## Testing, Linting & Build Verification

```bash
# Run the 8 physics, collision, reachability, and scoring unit tests
npm test

# Syntax-check server, Service Worker, and every ES module under src/game/
npm run lint

# Verify all required runtime HTML, CSS, and JS modules exist
npm run build
```

---

## License

This project is open source under the **[MIT License](./LICENSE)** — Copyright (c) 2026 **Md Shabbir Mia**.
