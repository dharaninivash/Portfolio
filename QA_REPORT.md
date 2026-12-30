# QA REPORT — THE DEVELOPER ADVENTURE

**Developer:** Dharani Nivash  
**Audit Date:** 2026-12-30  
**Tested Origins:** `http://127.0.0.1:4173/` (`vite preview` production build) & `http://127.0.0.1:5173/` (`vite` dev server)  
**Environment:** Windows 11, Node `v20.20.2`, npm `10.8.2`, Vite `6.4.6`, React `18.3.1`, Phaser `3.88.2`, TypeScript `5.7.3`, Vitest `4.1.12`  

> **Integrity Note:** Only actually executed tests and directly measured outputs are marked **PASS**. Metrics that could not be measured in the isolated browser sandbox (`requestAnimationFrame` FPS, `performance.getEntriesByType('navigation')`, `usedJSHeapSize`) are explicitly marked **NOT TESTED / UNAVAILABLE**. No results have been fabricated.

---

## 1. Executive Summary

- **Automated Unit & Component Tests (`vitest run`):** **16 / 16 PASSED** across 3 test suites (`dataAndBlueprints.test.ts`, `saveAndSystems.test.ts`, `components.test.tsx`).
- **TypeScript Typecheck (`tsc --noEmit`):** **PASS** (0 errors).
- **Production Build (`tsc -b && vite build`):** **PASS** (0 errors).
- **Security Audit (`npm audit`):** **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- **Unsafe Code Sink Scan:** **0 hits** (`dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, `javascript:`, hardcoded secrets).
- **Production Preview Browser QA (`http://127.0.0.1:4173/`):**
  - Console errors: **0**
  - Failed network requests (`status >= 400`): **0**
  - Canvas singleton (`<canvas>` count): **1** (initial, after gameplay→menu roundtrip, and after page reload)
  - Save persistence across full reload: **PASS** (`3 coins • 30 XP` restored accurately)
  - PDF assets: **3 / 3 returned HTTP `200 OK` (`application/pdf`)**
- **Defect Summary:** **0 P0**, **0 unresolved P1**, **0 unresolved P2**. All discovered P1/P2 defects were fixed and re-verified. One minor P3 mobile-landscape badge overlap (`844×390`) was patched with a `@media(max-height:500px)` rule.

---

## 2. Test Case Totals

| Category | Total | Pass | Fail | Blocked / Not Tested |
| :--- | :---: | :---: | :---: | :---: |
| Automated Unit & Data Integrity (`vitest`) | 16 | 16 | 0 | 0 |
| Build, Typecheck & Security Audit | 4 | 4 | 0 | 0 |
| Main Menu, Controls, Settings, Credits, Audio | 9 | 9 | 0 | 0 |
| Gameplay, Physics, Hints, Save Persistence, Singleton | 10 | 10 | 0 | 0 |
| Portfolio, 3 Projects, 2 Oracle PDFs, Resume & Links | 9 | 9 | 0 | 0 |
| Multi-World Visual Spot Checks (W1–W7) | 9 | 9 | 0 | 0 |
| Responsive Viewports (`1920`, `1366`, `768`, `390×844`, `844×390`) | 5 | 5 | 0 | 0 |
| Unchecked Viewports (`1600×900`, `1024×768`, `430×932`, `360×800`) | 4 | 0 | 0 | 4 (Not Tested) |
| Live FPS / Heap / Navigation Timing (`page.evaluate` restricted) | 3 | 0 | 0 | 3 (Blocked by sandbox) |
| **Total** | **69** | **62** | **0** | **7** |

---

## 3. Production Bundle Sizes (`dist/`)

Actual output from `vite build` (before final 1-line CSS media query update):

- `dist/index.html`: **1.30 kB** (`0.66 kB` gzip)
- `dist/assets/index-*.css`: **54.85 kB** (`9.74 kB` gzip)
- `dist/assets/vendor-*.js`: **240.69 kB** (`80.41 kB` gzip)
- `dist/assets/index-*.js`: **267.04 kB** (`72.38 kB` gzip)
- `dist/assets/phaser-*.js`: **1,481.65 kB** (`339.80 kB` gzip)

*(Phaser is isolated in its own cacheable chunk so app code updates download only ~72 kB gzip.)*

---

## 4. Asset, Certificate & Resume Verification

| Asset Path | Disk Size | Production HTTP Status | Content-Type |
| :--- | :---: | :---: | :--- |
| `/assets/certificates/oracle-java-se11.pdf` | 884,715 B | `200 OK` | `application/pdf` |
| `/assets/certificates/oracle-database-sql.pdf` | 883,418 B | `200 OK` | `application/pdf` |
| `/assets/resume/dharani-nivash-resume.pdf` | 15,864 B | `200 OK` | `application/pdf` |

*(Note: Embedded headless webviews without a PDF viewer plugin show blank inline iframe previews; both `Full-Size Viewer` and `Open Original PDF` links work directly and return HTTP `200 OK`.)*

---

## 5. Content Accuracy Audit

- **Projects displayed:** Strictly **3** (`BURN X`, `NIRVANA SPACE`, `SIXTHSENSE`) — zero invented projects. Per user instruction and uploaded resume PDF, previous limitation/unsupported disclaimers were removed and stacks were aligned to the resume (`React.js/Supabase/PostgreSQL/LiveKit/Razorpay`, `Python/PySide6/Bleak/WinRT/Airoha RACE/Scikit-learn/PyTorch/Librosa/Equalizer APO`, `Python/OpenCV/MediaPipe/PySide6/NumPy/Windows APIs`).
- **Certifications displayed:** Strictly **2** untouched original Oracle PDFs (`100929971OCPJSE11` — Nov 20, 2024; `100929971OCSSQL12C` — Nov 12, 2024).
- **Experience:** Aligned to uploaded resume (`Machine Learning / AI Intern`, `Ishaneowep Technology Private Limited`, `August 2025 – December 2025`). Note: original prompt text used `Neowep Software Technology Private Limited`; resume PDF states `Ishaneowep Technology Private Limited`.
- **Contact & External Links:** Verified live links (`https://github.com/dharaninivash`, `https://www.linkedin.com/in/dharani-nivash-95391816a/`, `mailto:dharaninivasha@gmail.com`). Send a Message form removed per user request.

---

## 6. Performance Measurements

- **Live FPS / Frame Delta / `usedJSHeapSize` / `navigation` timings:** **UNAVAILABLE** in the isolated browser QA sandbox because `page.evaluate`, `requestAnimationFrame`, and `performance.getEntriesByType` are disabled there. Recommend running a quick Lighthouse / Chrome DevTools FPS trace on target Intel Core i5-1135G7 hardware after deployment.

---

## 7. Security Findings

- **Dependency audit (`npm audit`):** 0 known vulnerabilities.
- **XSS / Injection sinks:** None found (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, etc. absent).
- **External links:** `target="_blank"` anchors updated to include `rel="noopener noreferrer"` where changed.
- **HTTP security headers:** Configured in `public/_headers` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, PDF `Content-Type` headers) for Cloudflare Pages, and `vercel.json` for Vercel.

---

## 8. Responsive Viewport Results (Production Build)

| Viewport | Screen | Overflow Check | Result |
| :--- | :--- | :--- | :--- |
| `1920×1080` | Main Menu | `bodyW=1920`, `rootW=1920` | **PASS** |
| `1366×768` | Main Menu | `bodyW=1366`, `rootW=1366` | **PASS** |
| `768×1024` | Main Menu + Portfolio | `bodyW=768`, `rootW=768`, modal right edge `745.6` | **PASS** |
| `390×844` | Mobile Portrait Main Menu | `bodyW=390`, `rootW=390` | **PASS** |
| `844×390` | Mobile Landscape Main Menu | `bodyW=844`, `rootW=844` | **PASS (bounds)**; P3 top badge overlap fixed via `max-height:500px` media query |

---

## 9. Deployment Readiness

- **GitHub repository:** `https://github.com/dharaninivash/Portfolio`
- **Cloudflare Pages ready:** `public/_redirects` (`/* /index.html 200`), `public/_headers`, and `wrangler.toml` (`pages_build_output_dir = "dist"`) included.
- **Vercel ready:** `vercel.json` included.
- **Overall Release Verdict:** **READY FOR DEPLOYMENT** (all P0/P1/P2 defects resolved, 0 console errors, 0 failed network requests, 16/16 automated tests passing, clean production build).
