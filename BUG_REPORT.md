# BUG REPORT — THE DEVELOPER ADVENTURE

**Last Updated:** 2026-12-30  

| Bug ID | Severity | Title | Root Cause | Fix Applied | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `BUG-001` | P1 | Guide Aria embedded inside raised dirt platform in W1 | Spawned at `y=288` on overlook spanning `x=19..24, y=16 (256px)` | Moved Guide Aria to `x=352, y=256` | **Fixed & Verified** |
| `BUG-002` | P1 | W2 Bounce Springs hit solid underside of Tiers 2–4 | `worldBlueprints.ts` omitted `oneWay: true` on upper tiers | Made Tiers 2/3/4 `oneWay: true`, removed blocking wall, added side ledges & `▲` cues | **Fixed & Verified** |
| `BUG-003` | P1 | Stale HMR `SaveManager.setCurrentStage` crash in dev | Long-running Vite dev server served stale cached module | Clean `vite --force` restart & verified fresh production preview | **Fixed & Verified** |
| `BUG-004` | P2 | `Escape` pause failed after closing Dialogue until canvas click | Duplicate Phaser `keyEsc` listener vs React focus | Centralized `Escape` handler in `App.tsx`, added `resetKeys()` | **Fixed & Verified** |
| `BUG-005` | P2 | Phaser swallowed `A/W/D/E/Space` keys while typing inside UI inputs | `addKey()` defaulted to `enableCapture = true` globally | Disabled global capture, added `setGameKeyboardEnabled(activePlay)` in `App.tsx` | **Fixed & Verified** |
| `BUG-006` | P2 | W1 pushed both `'1-1'` and `'w1'` inflating `getCompletionPercentage()` | `World1Scene.completeStage()` called `completeStage` twice | Removed `'1-1'` write; filtered `LevelManager` strictly against valid stage IDs | **Fixed & Unit Tested** |
| `BUG-007` | P2 | W5 spawned player directly on top of left bounce spring | `spawn.x=80` overlapped spring at `x=84` | Moved spring to `x=54` and spawn to `x=114` | **Fixed & Verified** |
| `BUG-008` | P2 | Boss Health Bar overlapped center jump ledge at `862×722` | Rendered inside `justify-between` flex middle slot | Anchored `fixed inset-x-0 bottom-3` | **Fixed & Verified** |
| `BUG-009` | P2 | `World1Scene` lacked `X`/`K` Air-Dash & stuck hint banner | Only wired mid-air `SHIFT`; hints only ran in `StageScene` | Added `X`/`K` dash keys + 12s adaptive hint banner to `World1Scene` | **Fixed & Built** |
| `BUG-010` | P2 | `BossScene` emitted `interact:prompt` every frame after victory | Unchecked `gameEvents.emit` inside `update()` | Guarded emit behind `lastRevealPromptVisible` state diff | **Fixed & Built** |
| `BUG-011` | P2 | `ChallengeQuizModal` froze at `0s` with no timeout feedback | Timer clamped at `0` without `timedOut` state | Added `timedOut` flag, disabled expired choices, added **Retry Quiz** button | **Fixed & Built** |
| `BUG-012` | P2 | Pause Menu showed hardcoded `World 1 — Stage 1-1` | Static string inside `PauseMenu.tsx` | Passed dynamic `stageLabel` from live HUD state | **Fixed & Built** |
| `BUG-013` | P2 | Top HUD wrapped onto 2 rows over canvas at `862×722` | Center quest card shown at `md` | Kept row 1 clean (`hidden lg:flex`) + compact `< lg` quest chip | **Fixed & Verified** |
| `BUG-014` | P2 | FormSubmit AJAX threw `Network error` on `127.0.0.1` | FormSubmit blocks localhost & JSON CORS preflight | Removed message form per user request; kept clean direct profile cards | **Resolved (Removed)** |
| `BUG-015` | P3 | Achievement toast overlapped progress bar / Pause modal | `top-16 z-[60]` conflicted with modal & HUD | Moved to `top-24 z-30` beneath modals | **Fixed & Verified** |
| `BUG-016` | P3 | World Map showed `Planned` badge & 0% bar sliver | Static fallback & `Math.max(4, pct)` | Shows `Playable` for active rooms & exact `completionPct` | **Fixed & Verified** |
| `BUG-017` | P3 | Main Menu `WORLD MAP` & Contact URLs wrapped awkwardly | Tight fixed widths & `break-all` | Shortened label to `Map`; Contact cards use `lg:grid-cols-3 whitespace-nowrap` | **Fixed & Verified** |
| `BUG-018` | P3 | Unused `src/game/entities/Boss.ts` & leftover `statusNotice`/`limitations` fields | Retired stubs left after refactor | Deleted `Boss.ts`, removed empty fields | **Fixed & Built** |
| `BUG-019` | P3 | Mobile landscape (`844×390`) top-left badge overlapped title pill | Short viewport height crowded header row | Added `[@media(max-height:500px)]:hidden` on top-left badge | **Fixed (verify live post-deploy)** |
| `BUG-020` | P4 | Inline PDF iframe preview blank in headless webviews | Headless Chromium lacks PDF plugin | Kept real PDF viewer + `Full-Size Viewer` / `Open PDF` buttons (HTTP `200 OK`) | **Documented** |
