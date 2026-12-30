# Blood & Glory: Ragnarok

A complete, zero-config Vercel-deployable 3D tabletop strategy web game inspired by **Blood Rage**. Built with **React 18**, **TypeScript**, **Three.js / React Three Fiber / Drei**, **Zustand**, **Tailwind CSS**, and **Vitest**.

---

## Features & Full 3-Age Game Loop

Play **2–4 clans** (Wolf, Bear, Raven, Serpent) in **Solo vs. AI** (Normal / Hard difficulty) or **Pass-and-Play Hotseat** mode with automatic privacy curtains:

1. **Gods' Gifts (Card Drafting)** — Draft from a **96-card Age I–III deck** (32 cards per Age: Battle cards, Clan/Warrior/Leader/Ship Upgrades, Monster Summons, and Quests). Packs pass clockwise in Ages I & III and counter-clockwise in Age II. Includes a **Peek Board & Mat** toggle and TTS-style **hover-to-zoom Card Inspector**.
2. **Action Phase** — Spend Rage across a carved oak 3D Norse gaming table:
   - **Invade:** Deploy Warriors (1R), Leaders (0R), or Longships (2R; 1R with *Sea Wolves*) up to your **Horns** cap.
   - **March (1R):** Move figures between surviving provinces (including central **Yggdrasil**) or move Ships between fjords.
   - **Upgrades & Monsters:** Play cards from the arched Hand Fan (click or drag-to-play) to upgrade your Clan Mat or unleash **Troll**, **Mountain Giant**, **Fenrir**, **Sea Serpent**, **Valkyrie**, or **Fire Giant** miniatures directly onto Midgard.
   - **Secret Quests (0R):** Commit Quest cards face-down to score Glory and stat boosts at Age end.
   - **Pillage (0R):** Trigger **Call to Battle** from adjacent provinces, lock simultaneous secret **Battle Cards**, reveal strengths + supporting fjord ships + Loki/Thor/Frigg effects, send losers to **Valhalla**, and claim Pillage rewards.
3. **Quest Resolution** — Reveal completed Quests for Glory & stat upgrades, discard excess cards down to keep limit.
4. **Ragnarok** — The current Age's Doomed Province burns into an obsidian crater; figures there ascend to Valhalla for +2 / +3 / +4 Glory each (Age I / II / III).
5. **Valhalla Release & Scoring** — Return slain figures to Clan reserves, advance to the next Age, and tally end-game stat track milestones after Age III (+10 Glory at rank 8–9, +20 Glory at rank 10+).

### Tabletop Polish
- Interactive 3D **Midgard board**, **Valhalla hall**, **Ages & Ragnarok track**, **4 physical Clan Mats** with live stat track cubes & reserve benches, and smooth parabolic hop animations.
- **9 CC0-1.0 GLB miniatures** with automatic bounding-box grounding, `SkeletonUtils.clone`, colored clan base rings, and instant fallback/toggle to sculpted procedural Three.js meshes (`GLB` / `Sculpt`).
- Procedural Web Audio API **Norse sound effects** (warhorn, axe clash, thud, parchment rustle, Ragnarok rumble, victory chord) with mute toggle.
- Camera presets (`Overview`, `My Mat`, `Battle`, `Valhalla`), **Chronicle** log drawer, tabbed **Rules** quick-reference, and `localStorage` auto-save/resume.
- Keyboard shortcuts: `R` (Overview Camera), `M` (Clan Mat), `L` (Chronicle Log), `Esc` (Cancel / Close).

---

## Local Development

```bash
npm install
npm run fetch-assets   # Downloads CC0-1.0 GLB models & generates board/card SVGs + manifest.json
npm run dev            # Start Vite dev server
npm test               # Run Vitest rules engine & full 3-Age AI simulation tests
npm run build          # Type-check (tsc -b) and build production dist/
npm run preview        # Preview dist/ locally
```

---

## Asset Pipeline & Custom Overrides (`public/assets/manifest.json`)

All assets are organized and wired through `public/assets/manifest.json`:

- **3D Models (`public/assets/models/`):**
  Replace any `.glb` file (`warrior.glb`, `leader.glb`, `ship.glb`, `troll.glb`, `mountain_giant.glb`, `fenrir.glb`, `sea_serpent.glb`, `valkyrie.glb`, `fire_giant.glb`) with your own custom mesh and re-run `npm run fetch-assets` (without `--force`) to refresh its SHA-256 hash — existing files are preserved automatically.
- **Board & Clan Sheets (`public/assets/board/`):**
  `midgard-map.svg`, `valhalla-board.svg`, `age-ragnarok-track.svg`, and `clan-mat-{wolf,bear,raven,serpent}.svg`.
- **Card Artwork (`public/assets/cards/`):**
  To override the art for any specific card ID (e.g., `a1-battle-thor-4`), drop `public/assets/cards/override-a1-battle-thor-4.png` (or `.webp`/`.jpg`/`.svg`) and re-run `npm run fetch-assets` — it will be picked up automatically in `manifest.json` with zero code changes.

### 3D Asset Credits (CC0-1.0)
All downloaded `.glb` miniatures are sourced from **CC0-1.0 Public Domain** catalogs ([Quaternius](https://quaternius.com/) via `trebeljahr/quaternius-showcase` and [Mint Free 3D Models](https://mint.gg/free-3d-models)). Exact source URLs, byte sizes, and SHA-256 digests are recorded in `public/assets/manifest.json`.

---

## Deploying to Vercel

This project includes a zero-config [`vercel.json`](./vercel.json) SPA configuration:

1. Push this repository to GitHub (or deploy directly with `npx vercel`).
2. Import the repository in **Vercel** — framework preset is automatically detected as **Vite**, build command `npm run build`, output directory `dist`.
3. Deploy! Static assets under `/assets/` are served directly without SPA rewrites.

---

*Note: Blood & Glory: Ragnarok is an original fan-made web strategy game inspired by Viking tabletop area-control mechanics and Norse mythology.*
