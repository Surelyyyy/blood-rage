# BLOOD & GLORY: RAGNAROK — Build Progress & Checkpoint

A complete, zero-config Vercel-deployable 3D tabletop web game inspired by **Blood Rage**.

> **Status: COMPLETE — Ready for Vercel Deployment**

## Phase Checklist

### Phase 1: Project Scaffold, Dependencies, Vercel Config, and `BUILD_PROGRESS.md`
- [x] Create `BUILD_PROGRESS.md` and `$HOME`-safe `.gitignore`
- [x] Initialize git repository (`main` branch) with local identity
- [x] Create `package.json` (React 18 + R3F v8 + Three.js + Drei + Zustand + Tailwind + Vitest)
- [x] Create `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`
- [x] Create `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`
- [x] Run `npm install` and verify `npm run build` succeeds cleanly
- [x] Git commit: `Phase 1: Project scaffold, dependencies, Vercel config, and BUILD_PROGRESS.md` (`7de9460`)

### Phase 2: Asset Pipeline, CC0 3D Models + Procedural Fallbacks, Card Database, and Board SVGs
- [x] Create `scripts/fetch-assets.mjs` (downloads CC0-1.0 `.glb` models, validates `glTF` magic header, respects user overrides, generates board/clan/card SVGs, writes `public/assets/manifest.json`)
- [x] Generate 96-card Age I–III database in `src/data/cards.json` (32 cards per Age: 16 at 2P, +8 at 3P, +8 at 4P)
- [x] Create `src/assets/assetManifest.ts` with override-aware model & card asset resolution
- [x] Create `src/components/three/ProceduralMiniatures.tsx` with sculpted procedural fallbacks for all 9 unit types
- [x] Run `npm run fetch-assets` and inspect generated assets + `public/assets/manifest.json` (9/9 GLBs fetched!)
- [x] Verify `npm run build` succeeds cleanly
- [x] Git commit: `Phase 2: Asset fetcher, CC0 3D GLB models, procedural fallbacks, board/card SVGs, and 96-card Age I-III deck` (`ce6e935`)

### Phase 3: Core Game Rules Engine (`src/engine/`), AI Bot Logic, Zustand Store, and Unit Tests
- [x] Create `src/engine/types.ts` and `src/engine/boardData.ts`
- [x] Create `src/engine/gameEngine.ts` (setup, Gods' Gifts draft, Action phase, Call to Battle, Combat & Pillage, Quests, Ragnarok, Valhalla Release, Age progression, End-Game scoring)
- [x] Create `src/engine/aiBot.ts` (Normal & Hard difficulty tactical AI)
- [x] Create `src/store/gameStore.ts` (Zustand store, UI selection state, AI scheduler, localStorage save/resume)
- [x] Create `src/engine/__tests__/gameEngine.test.ts` (comprehensive Vitest suite including full 3-Age AI-vs-AI simulation)
- [x] Run `npm test` and `npm run build` cleanly
- [x] Git commit: `Phase 3: Core Blood Rage rules engine, AI bots, Zustand store, and Vitest test suite` (`bd77912`)

### Phase 4: 3D Tabletop Scene
- [x] Create `src/assets/svgTextureLoader.ts` (high-res offscreen `<canvas>` rasterizer with max anisotropy + fallback)
- [x] Create `src/components/three/ModelErrorBoundary.tsx` and `src/components/three/Miniature3D.tsx` (`SkeletonUtils.clone`, bounding-box normalization flush at `y = 0`, clan base rings, parabolic movement animations)
- [x] Create `src/components/three/MidgardBoard3D.tsx` (clickable provinces, Yggdrasil, fjords, pillage tokens, Ragnarok doom brazier & crater)
- [x] Create `src/components/three/TableEnvironment3D.tsx` (oak table, lighting, 4 physical Clan Mats with stat tracks & reserves, Valhalla board, Age/Ragnarok track)
- [x] Create `src/components/three/CameraRig.tsx` and `src/components/three/TabletopCanvas.tsx`
- [x] Wire `<TabletopCanvas />` into `src/App.tsx`, verify `npm test` and `npm run build`
- [x] Git commit: `Phase 4: 3D Norse tabletop scene, Midgard board, GLB/procedural miniatures, Valhalla, and camera presets` (`9dbe9a9`)

### Phase 5: 2D/3D Tabletop UI Overlay, Card Renderer, Hover-to-Zoom, Modals & Sound FX
- [x] Create `src/audio/soundEngine.ts` (Web Audio procedural Norse SFX)
- [x] Create `src/components/ui/NorseCard.tsx` and `src/components/ui/CardInspector.tsx` (hover-to-zoom magnifier)
- [x] Create `src/components/ui/HandFan.tsx` and `src/components/ui/ActionBar.tsx` (drag-to-play + contextual prompts)
- [x] Create `src/components/ui/TopBar.tsx`, `src/components/ui/DraftOverlay.tsx`, `src/components/ui/ClanMatModal.tsx`, `src/components/ui/CombatModal.tsx`
- [x] Create `src/components/ui/PhaseTransitionModal.tsx`, `src/components/ui/VictoryModal.tsx`, `src/components/ui/ChronicleDrawer.tsx`, `src/components/ui/RulesModal.tsx`, `src/components/ui/LobbyModal.tsx`
- [x] Wire full UI + hotkeys (`R`, `M`, `L`, `Esc`) in `src/App.tsx`, optimize Vite chunks, verify `npm test` and `npm run build`
- [x] Git commit: `Phase 5: Complete 2D/3D tabletop HUD, SVG card renderer, hover-to-zoom, combat, and clan mats` (`32c371c`)

### Phase 6: End-to-End Browser Playthrough Verification & Vercel Readiness
- [x] Run `npm run build` and start preview server (`vite preview --host 127.0.0.1 --port 4173`)
- [x] Verify end-to-end playthrough via `browser` subagent (zero console/404 errors, lobby, drafting, peek board, camera presets, invade/upgrade/quest, pillage/combat, Ragnarok -> Age II, chronicle, rules)
- [x] Fix all 5 visual/runtime issues (inline SVG favicon, CardInspector hover cleanup, material UUID keying for 3D Clan Mats, single-row TopBar at 1280px, HandFan bottom clearance + ActionBar contrast) + optimize GLB shadows/DPR and re-verify cleanly in browser
- [x] Stop preview server, write `README.md`, run final `npm test` and `npm run build`
- [x] Check off all items and commit: `Phase 6: End-to-end browser playthrough verification, bundle optimization, and Vercel deployment docs`

## Key File Paths
- **Phase 1:** `BUILD_PROGRESS.md`, `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`
- **Phase 2:** `scripts/fetch-assets.mjs`, `public/assets/manifest.json`, `public/assets/models/*.glb` (9 CC0 models), `public/assets/board/*.svg` (7 textures), `public/assets/cards/*.svg` (21 artworks + 3 backs), `src/data/cards.json` (96 cards), `src/assets/assetManifest.ts`, `src/components/three/ProceduralMiniatures.tsx`
- **Phase 3:** `src/engine/types.ts`, `src/engine/boardData.ts`, `src/engine/gameEngine.ts`, `src/engine/aiBot.ts`, `src/store/gameStore.ts`, `src/engine/__tests__/gameEngine.test.ts`
- **Phase 4:** `src/assets/svgTextureLoader.ts`, `src/components/three/ModelErrorBoundary.tsx`, `src/components/three/Miniature3D.tsx`, `src/components/three/MidgardBoard3D.tsx`, `src/components/three/TableEnvironment3D.tsx`, `src/components/three/CameraRig.tsx`, `src/components/three/TabletopCanvas.tsx`
- **Phase 5:** `src/audio/soundEngine.ts`, `src/components/ui/{NorseCard,CardInspector,HandFan,ActionBar,TopBar,DraftOverlay,ClanMatModal,CombatModal,PhaseTransitionModal,VictoryModal,ChronicleDrawer,RulesModal,LobbyModal}.tsx`, `src/App.tsx`, `vite.config.ts`
- **Phase 6:** `README.md`, `index.html` (SVG favicon), texture/shadow/DPR/UI polish across `Miniature3D.tsx`, `TabletopCanvas.tsx`, `TableEnvironment3D.tsx`, `MidgardBoard3D.tsx`, `NorseCard.tsx`, `CardInspector.tsx`, `gameStore.ts`, `TopBar.tsx`, `HandFan.tsx`, `ActionBar.tsx`, `ChronicleDrawer.tsx`

## Current Status
- **Active Phase:** COMPLETE
- **Next Step:** Ready to push to GitHub and deploy directly to Vercel.

## Deployment
- [x] Live on Vercel: https://blood-rage.vercel.app (project `blood-rage`, source https://github.com/Surelyyyy/blood-rage). Build clones the public repo and runs `npm run vercel-build`; redeploy via `create_deployment` with the same wrapper or connect the Vercel GitHub app for auto-deploys.
