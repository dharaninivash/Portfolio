# TEST CASES — THE DEVELOPER ADVENTURE

**Last Updated:** 2026-12-30  
**Suites:** Vitest (`npm test`) + Live Production Browser QA (`http://127.0.0.1:4173/`)

| ID | Area | Test Case | Type | Status |
| :--- | :--- | :--- | :--- | :---: |
| `TC-01` | Menu | Fresh origin renders `Start Adventure`, `0/7` Core Ring, no `Recruiter Mode`, no `Press Start` footer | Auto + E2E | **PASS** |
| `TC-02` | Menu | `Controls`, `Settings`, `Credits` open and close cleanly | E2E | **PASS** |
| `TC-03` | Menu | Audio Mute toggles `Sound On` ↔ `Muted` | E2E | **PASS** |
| `TC-04` | Engine | Strictly 1 `<canvas>` before play, after return to menu, and after reload | E2E | **PASS** |
| `TC-05` | Save | `startNewGame()` preserves audio & gameplay settings | Vitest | **PASS** |
| `TC-06` | Save | Coin collection deduplicates IDs and accumulates exact XP | Vitest | **PASS** |
| `TC-07` | Save | Skill, puzzle, secret room, and boss defeat rewards are idempotent | Vitest | **PASS** |
| `TC-08` | Save | Checkpoint save and clear persist correctly | Vitest | **PASS** |
| `TC-09` | Save | Corrupted JSON in `localStorage` recovers safely | Vitest | **PASS** |
| `TC-10` | Save | Full page reload preserves `Continue`, coins (`3`), and XP (`30`) | E2E | **PASS** |
| `TC-11` | Save | `resetAllProgress()` zeroes coins/XP/flags | Vitest | **PASS** |
| `TC-12` | Progression | Quests & achievements award XP once only | Vitest | **PASS** |
| `TC-13` | Progression | `LevelManager.getCompletionPercentage()` ignores legacy IDs and caps at 100% | Vitest | **PASS** |
| `TC-14` | W1 | Movement, jump, coin collection, Guide Aria on overlook, dialogue, Escape pause | E2E | **PASS** |
| `TC-15` | W2 | Upper tiers are `oneWay: true`; bounce spring launches player onto Tier 2 | Vitest + E2E | **PASS** |
| `TC-16` | W2 | Adaptive `HINT:` banner triggers automatically after ~11–13s without progress | E2E | **PASS** |
| `TC-17` | W2 | `Languages Codex` unlocks Python, Java, C (`+75 XP`) | E2E | **PASS** |
| `TC-18` | W3 | Strictly 3 approved projects (`BURN X`, `NIRVANA SPACE`, `SIXTHSENSE`) | Vitest + E2E | **PASS** |
| `TC-19` | W3 | 3A Gym, 3B Audio Dungeon (headphones/EQ/vinyl), 3C Vision Matrix (21-point hand) render cleanly | E2E | **PASS** |
| `TC-20` | W4 | R&D Rooftops render skyline, `R&D`/`AI`/`QA`, glass elevators, coffee vents | E2E | **PASS** |
| `TC-21` | W5 | Player spawns safely on carpet floor (not on left spring); both Oracle PDF frames visible | E2E | **PASS** |
| `TC-22` | W5 | Both Oracle PDFs exist on disk (>100 kB) and return HTTP `200 OK` (`application/pdf`) | Vitest + E2E | **PASS** |
| `TC-23` | W6 | Timed challenge validates answers, awards XP, handles `0s` timeout & Retry | Vitest + E2E | **PASS** |
| `TC-24` | W7 | `THE NULL TITAN` arena shows flanking springs, bottom HP bar, active bolts/slam | E2E | **PASS** |
| `TC-25` | W7 | Restored Digital Core opens `Developer Reveal` with stats & real links | E2E | **PASS** |
| `TC-26` | Portfolio | Resume PDF exists on disk and returns HTTP `200 OK` (`application/pdf`) | Vitest + E2E | **PASS** |
| `TC-27` | Portfolio | Contact displays GitHub, LinkedIn, Email (no message form) on single lines | Vitest + E2E | **PASS** |
| `TC-28` | Responsive | `1920×1080`, `1366×768`, `768×1024`, `390×844`, `844×390` zero horizontal overflow | E2E | **PASS** |
| `TC-29` | Responsive | `1600×900`, `1024×768`, `430×932`, `360×800` | E2E | **NOT TESTED** |
| `TC-30` | Perf | Navigation timing, live FPS, JS heap (`page.evaluate` blocked in sandbox) | E2E | **BLOCKED** |
| `TC-31` | Security | `npm audit` returns `0` vulnerabilities & unsafe sink scan returns `0` hits | CLI | **PASS** |
| `TC-32` | Build | `tsc --noEmit` & `tsc -b && vite build` succeed with `0` errors | CLI | **PASS** |
