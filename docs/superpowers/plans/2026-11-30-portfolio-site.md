# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the expressive, motion-led portfolio from the approved mockup as a fast static Astro site, with content editable in a Sanity dashboard and video streamed by Mux.

**Architecture:** This is an npm-workspaces monorepo. `site/` is the Astro static site; `studio/` is the Sanity Studio. The site reads content through one module (`site/src/lib/content.ts`). That module returns built-in sample data when `SANITY_PROJECT_ID` is unset and queries Sanity at build time when it is set, so the whole site works before any accounts exist. Motion is a separate client layer (`site/src/motion/`), loaded once with Astro's `<ClientRouter />`. It re-initialises on every `astro:page-load` and does nothing beyond leaving content visible under reduced motion or with JS off.

**Tech Stack:** Node 22, Astro 7.x, GSAP 3.15 (+ScrollTrigger), Lenis 1.3, hls.js (lazy, showreel/project video only), Sanity 6 + `sanity-plugin-mux-input`, `@sanity/client`, Vitest, `@playwright/test@1.63.0` (matches the preinstalled browser; do not run `playwright install`).

**Spec:** `docs/superpowers/specs/2026-11-30-portfolio-site-design.md`. Visual reference: mockup v3, https://claude.ai/artifact/Q181NuR7sicv68mej1QeRd. Its source is the scratchpad file `portfolio-mockup.html`; copy its exact easings, durations and CSS values.

## Global Constraints

- Colours (light): bg `#d9d7d2`, ink `#1b1b1a`, mute `#9d9b96`, line `#c4c2bd`. Dark: bg `#141413`, ink `#e9e7e2`, mute `#5d5c59`, line `#2b2b29`. Dark mode follows `prefers-color-scheme`, with no toggle. No accent colour.
- Display: Inter Tight 500, `letter-spacing:-0.04em`, `line-height:0.9`. Text: Inter. Both self-hosted, subset, `font-display:swap`, display face preloaded.
- Media grid: 6px gaps, 3px radius. Pill buttons are black (`--ink`) with bg-coloured text.
- Disciplines (exact, in order): Brand, Visual, Motion, Video, AI, Stills. Work filter chips: All + those six.
- Only `transform`, `opacity` and `clip-path` are animated. Never animate filtered or blended elements.
- Video: never autoload full files. Previews load only near the viewport, poster first. The full showreel loads only on Play.
- `prefers-reduced-motion: reduce` → no marquee movement, no scrubbing, all text in final colour, static content.
- With JS disabled, every page is readable and every link works.
- No horizontal page scroll at 360px width.
- Lighthouse mobile Performance ≥ 90 on the built sample site.
- Placeholder copy uses "Your Name"; every owner-supplied value comes from `settings`.

## Review Focus

1. **Image-only project (no cover video):** the tile/row shows the image, there is no hover-play, and no console error. Test in Task 2 (`coverKind`) and Task 5 (e2e).
2. **Missing optional fields (no client/tools/year):** those fact rows are absent, not empty. Test in Task 6.
3. **Fewer than 8 featured projects, or zero projects:** the home grid still ends with the "View all" tile and has no holes; the Work page shows "No projects yet". Test in Task 2 (`packHomeGrid`) and Task 5.
4. **Long titles (40 chars) on a 360px screen:** no horizontal overflow on home, work or project pages. Test in Task 6 (`no-overflow` spec runs all pages).
5. **Back/forward after wipe transitions:** animations re-init once. ScrollTrigger count after returning home equals the count on first load, with no doubled marquee. Test in Task 7.

---

## File Structure

```
package.json                     workspaces: site, studio
site/astro.config.mjs            static output, sitemap integration, site URL from env
site/src/styles/tokens.css       colours, fonts, base, .g gutter, .d display class
site/src/lib/types.ts            Project, Settings, Media, Discipline types
site/src/lib/sample.ts           sample settings + 10 sample projects (mockup content)
site/src/lib/content.ts          getSettings(), getProjects(), getProject(slug); source switch
site/src/lib/sanity.ts           GROQ queries + mapProject()/mapSettings() (doc → types)
site/src/lib/util.ts             filterProjects, adjacent, packHomeGrid, formatTimecode, muxUrls, coverKind, factRows
site/src/components/*.astro      Layout, Nav, Mark, Media, Marquee, WorksGrid, Tile, About, Disciplines,
                                 Talk, ShowreelBoard, FilterBar, ProjectRow, Facts, Gallery
site/src/pages/index.astro, work/index.astro, work/[slug].astro, 404.astro
site/src/motion/index.ts         init/teardown on astro:page-load / astro:before-swap
site/src/motion/{lenis,marquee,reveal,tiles,board,cursor,wipe,filter}.ts
site/tests/unit/*.test.ts        vitest
site/tests/e2e/*.spec.ts         playwright (against `astro preview`)
studio/sanity.config.ts, studio/schemas/{project,settings,index}.ts
README.md                        owner guide: dashboard, uploading, deploy, env vars
vercel.json                      build command + output
```

---

### Task 1: Scaffold monorepo, Astro site, tokens, test harness

**Files:**
- Create: `package.json`, `.gitignore`, `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/vitest.config.ts`, `site/playwright.config.ts`, `site/src/styles/tokens.css`, `site/src/components/Layout.astro`, `site/src/pages/index.astro` (stub), `site/public/fonts/*` (Inter Tight 500, Inter 400/500 woff2, latin subset)
- Test: `site/tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: `Layout.astro` props `{ title: string; description?: string; ogImage?: string }`, which renders `<ClientRouter />`, preloads the display font and links `tokens.css`. CSS classes `.g` (gutter `padding-inline:max(4vw,16px)`), `.d` (display type), `.pill`. Scripts: `npm run dev|build|preview|test:unit|test:e2e` in `site/`.

- [ ] **Step 1:** Initialise git at `/home/user`, add `.gitignore` (`node_modules`, `dist`, `.astro`, `.env*`, `.superpowers/`, `test-results`). Create the root workspaces `package.json` and an Astro 7 project in `site/` (minimal template, TypeScript strict). Add `@astrojs/sitemap`, `vitest`, and `@playwright/test@1.63.0`.
- [ ] **Step 2: Write the failing test** `smoke.spec.ts`:
```ts
test('home responds and uses tokens', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Your Name/);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(217, 215, 210)');
});
```
`playwright.config.ts`: `webServer: { command: 'npm run build && npm run preview -- --port 4321', port: 4321 }`, chromium only, `trace: 'off'`. Add projects `desktop` (1440×900) and `phone` (360×780).
- [ ] **Step 3:** Run `cd site && npx playwright test smoke`. Expected: FAIL (title or background).
- [ ] **Step 4:** Implement `tokens.css` with the Global Constraints values (using `light-dark()` plus the `[data-theme]` overrides as in the mockup) and `Layout.astro`. In `index.astro`, render `<Layout title="Your Name — Creative">`.
- [ ] **Step 5:** Run the smoke test again. Expected: PASS on both projects.
- [ ] **Step 6:** Commit `chore: scaffold astro site, tokens, test harness`.

---

### Task 2: Content types, sample data, pure helpers

**Files:**
- Create: `site/src/lib/types.ts`, `site/src/lib/sample.ts`, `site/src/lib/util.ts`, `site/src/lib/content.ts`
- Test: `site/tests/unit/util.test.ts`, `site/tests/unit/content.test.ts`

**Interfaces:**
- Produces (`types.ts`):
```ts
type Discipline = 'Brand'|'Visual'|'Motion'|'Video'|'AI'|'Stills';
type Media = { kind:'image'; src:string; alt:string; width:number; height:number; lqip?:string }
           | { kind:'video'; playbackId:string; alt:string; aspect:string /* "16:9" */ };
type Project = { slug:string; title:string; disciplines:Discipline[] /* [0] primary */; client?:string;
  role:string[]; tools:string[]; year?:number; summary:string; story:string /* HTML */;
  cover:Media; poster?:Media /* image shown before video; required when cover is video */;
  gallery:Media[]; featured:boolean; order:number };
type Settings = { name:string; intro:string; disciplinesLine:string; location:string; availability:string;
  email:string; bookingUrl?:string; socials:{label:string;url:string}[]; portrait:Media; about:string;
  showreel?:Media; showreelPreview?:Media; markSvg?:string };
```
- Produces (`util.ts`):
  - `filterProjects(p:Project[], d:Discipline|'All'):Project[]` matches any discipline, keeps order.
  - `adjacent(p:Project[], slug:string):{prev:Project; next:Project}` wraps around.
  - `packHomeGrid(p:Project[]):{items:Project[]; tall:Set<string>}` takes up to 8 featured projects, sorted by `order`. It marks index 0 and 5 tall when there are ≥6 items, so that 3 columns plus a tall "View all" tile fill rectangular rows.
  - `formatTimecode(sec:number):string` returns `"MM:SS"`.
  - `muxUrls(id:string):{hls:string; poster:string; preview:string}` returns `https://stream.mux.com/${id}.m3u8`, `https://image.mux.com/${id}/thumbnail.webp?width=1600`, `https://stream.mux.com/${id}/low.mp4`.
  - `coverKind(p:Project):'video'|'image'`.
  - `factRows(p:Project):[label:string,value:string][]` returns rows in the order Client, Discipline, Role, Tools, Year, omitting empty ones.
- Produces (`content.ts`): `getSettings():Promise<Settings>`, `getProjects():Promise<Project[]>` (sorted by `order`), `getProject(slug):Promise<Project|undefined>`. When `import.meta.env.SANITY_PROJECT_ID` is unset, these return `sample.ts`.

- [ ] **Step 1: Write failing tests** (`util.test.ts`):
  - `filterProjects(sample,'Motion')` returns only slugs whose disciplines include Motion; `'All'` returns all 10.
  - `adjacent(sample, first.slug).prev.slug === last.slug`.
  - `packHomeGrid` with 10 featured → 8 items, `tall` = {items[0].slug, items[5].slug}. With 3 featured → 3 items, `tall.size===0`. With 0 → `items.length===0`.
  - `formatTimecode(90)==='01:30'`, `formatTimecode(0)==='00:00'`, `formatTimecode(59.9)==='00:59'`.
  - `muxUrls('abc').hls==='https://stream.mux.com/abc.m3u8'`.
  - `factRows({...p, client:undefined, tools:[], year:undefined})` labels are `['Discipline','Role']`.
  - `coverKind` for an image cover returns `'image'`.
  - `content.test.ts`: with the env var unset, `getProjects()` length is 10, and `getProject('nope')` is `undefined`.
- [ ] **Step 2:** Run `npx vitest run`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement `types.ts`, `util.ts` and `content.ts`. In `sample.ts`, port the mockup's 10 projects (titles, clients, roles, tools, stories, years). One project ("Halftone") is image-only. One has a 40-character title: rename "Second Skin" to "Second Skin: A Fabric That Became A Place". Sample media uses local images in `site/public/sample/` (export 10 1600×1000 WebP covers plus 3 stills each, generated from the mockup's shape art with a small Node script, `site/scripts/make-samples.mjs`, using `@napi-rs/canvas` as a devDependency). Sample video covers point at the public Mux test asset `playbackId` (verify that one exists; if none is reachable, make sample covers image-only and leave `poster` unused).
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: content model, sample data, helpers`.

---

### Task 3: Shared components (Nav, Mark, Media, Talk)

**Files:**
- Create: `site/src/components/{Nav,Mark,Media,Talk}.astro`
- Modify: `site/src/components/Layout.astro` (render Nav, `<slot/>`, Talk, the `#wipe` overlay and the `#cur` cursor elements)
- Test: `site/tests/e2e/shared.spec.ts`

**Interfaces:**
- Consumes: `Settings`, `Media`, `muxUrls` (Task 2).
- Produces:
  - `Media.astro` props `{ media:Media; poster?:Media; sizes:string; eager?:boolean; preview?:boolean }`.
    - For images: `<img>` with a `srcset` of 480/960/1600 widths (Astro `<Image>`/`getImage` for local, the Sanity image URL builder `w=` for remote), `loading=lazy` unless `eager`.
    - For video with `preview`: `<video muted loop playsinline preload="none" data-src={muxUrls.preview} poster=…>`. The source is attached by motion `tiles.ts` near the viewport.
    - Root element `.media` with `data-kind`.
  - `Mark.astro`: inline `settings.markSvg` if set, else the 12-petal glyph (petal path `M0-46c7 0 9 18 0 36c-9-18-7-36 0-36z`, rotated every 30°). Prop `{ class?:string }`.
  - `Nav.astro`: mark→`/`, links Home `/`, Work `/work`, About `/#about`, and a pill "Book a call" → `bookingUrl ?? mailto:email`. Adds `aria-current="page"` on the current section.
  - `Talk.astro`: `<h2 id="lt">` with each character in `span.c` (aria-label "Let's talk"), the email link, the booking pill, and a footer `© {year} {name}`.

- [ ] **Step 1: Failing test** `shared.spec.ts`: on `/`, the nav has links named Home, Work and About. "Book a call" has `href` starting `mailto:` (sample has no bookingUrl). `#lt` has aria-label "Let's talk". The footer contains "© 2026 Your Name".
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement the components, copying styles from the mockup's `nav`, `.pill`, `.talk` and `footer` rules.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `feat: shared layout components`.

---

### Task 4: Home page

**Files:**
- Create: `site/src/components/{Marquee,WorksGrid,Tile,About,Disciplines}.astro`
- Modify: `site/src/pages/index.astro`
- Test: `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `getSettings`, `getProjects`, `packHomeGrid`, `coverKind`, `Media`, `Mark`.
- Produces DOM hooks used by motion (Task 7). Keep these exact:
  - `#htr`: marquee track, content duplicated twice. Contains `.spin` marks, a `.port` portrait and `.dash`.
  - `.intro p`, `.meta span`.
  - `#wh`: the WORKS heading, with `<sup>©21 — {yy}</sup>`.
  - `#grid`: tiles are `a.tile[href="/work/{slug}"]` (class `t` when tall) containing `.media`, `.lab` and `.cat`, plus a final `a.tile.t.all[href="/work"]`.
  - `#rv`: about text, with words wrapped in `span.w` at build time.
  - `#ap`: portrait.
  - `.rl`: discipline rows.
- Discipline rows (exact): Brand design / identity · systems; Visual design / campaigns · print; Motion design / 2D · 3D · type; Videography / direct · shoot; Video editing / cut · grade · sound; AI video / concept to final.

- [ ] **Step 1: Failing test** `home.spec.ts`:
  - `#grid a.tile` count is 9 (8 + View all), the last one has `href="/work"` and text "View all", and its text contains "10 projects".
  - The first tile `href` equals `/work/` + the first featured slug.
  - `#rv .w` count is greater than 20.
  - `.rl` count is 6.
  - The `h1`/marquee accessible name contains "Your Name".
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement using the mockup's markup and CSS (`.hero`, `.mq`, `.intro`, `.meta`, `.worksH`, `.grid`, `.tile`, `.about`, `.disc`). Tiles are links, not buttons. Covers use `Media` with `preview` when the cover kind is video.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `feat: home page`.

---

### Task 5: Work page with showreel board and filters (static and no-JS part)

**Files:**
- Create: `site/src/components/{ShowreelBoard,FilterBar,ProjectRow}.astro`, `site/src/pages/work/index.astro`, `site/src/motion/filter.ts`
- Test: `site/tests/e2e/work.spec.ts`

**Interfaces:**
- Consumes: `getProjects`, `getSettings`, `filterProjects`, `Media`.
- Produces:
  - `#board` (`role=button`, tabindex 0, `aria-label="Play showreel"`) containing `.media` (the preview loop), `#playB`, `#rtc` (text `00:00 / {formatTimecode(duration)}`, where duration comes from the Mux asset in Sanity, or 90 for the sample), and `#rbar`. With no showreel set, the board renders the first project's cover and the button links to `/work#list`.
  - `.fbar`: `#chips button[data-d]` (All + 6 disciplines) and `#cnt` ("Showing X of N").
  - `#plist`: `article.prow[data-d="Brand Motion"]` holding `a.prow-link[href=/work/{slug}]` (the whole row is clickable), `.pm` (media), `.num` (`01 / Brand / 2026`), `h3`, `.tags span` (role), `p` (summary), `.more`. Alternate rows get `.alt`.
  - `filter.ts`: `initFilter(root:HTMLElement):()=>void`. It toggles `hidden` on rows, updates `#cnt`, sets `aria-pressed`, writes `?d=Motion` to the URL with `history.replaceState`, and reads it on init. It returns a teardown.
  - Empty state: when there are 0 projects, `#plist` contains `p.empty` "No projects yet."

- [ ] **Step 1: Failing test** `work.spec.ts`:
  - `h1` text starts with "WORK" and contains "(10)".
  - `#board` is visible, with an aspect ratio ≈ 16/9 (±0.05).
  - Clicking chip "Motion" → visible `.prow` count equals the number of sample projects with Motion, `#cnt` text is "Showing {n} of 10", and the URL contains `?d=Motion`.
  - Loading `/work?d=AI` directly → only AI rows are visible.
  - Clicking the first row → URL is `/work/{slug}`.
  - Image-only project row: `.pm .media[data-kind=image]` exists and no `video` element.
  - With JS disabled (`test.use({ javaScriptEnabled:false })`), all 10 rows are visible and the chips are present.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement following the mockup's `.wph`, `.reelB`, `.board`, `.fbar`, `.plist` and `.prow` CSS. Load `filter.ts` via the motion entry (Task 7). For now, call it from an inline `<script>` in the page so the test passes.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `feat: work page, showreel board markup, filters`.

---

### Task 6: Project page

**Files:**
- Create: `site/src/pages/work/[slug].astro`, `site/src/components/{Facts,Gallery}.astro`, `site/src/pages/404.astro`
- Test: `site/tests/e2e/project.spec.ts`, `site/tests/e2e/no-overflow.spec.ts`

**Interfaces:**
- Consumes: `getProjects`, `getProject`, `adjacent`, `factRows`, `Media`.
- Produces:
  - `getStaticPaths` from `getProjects()`.
  - DOM: `#pa` (hero media, `eager`, with HLS for video), `h1#ptl`, `dl#pf` from `factRows`, `.story` (`set:html` from the story HTML), `.gallery` (images and videos, where videos are muted autoplay-on-view with `preload=none`), `a#prev`/`a#next`, and `.pc` "03 / 10".
  - `<Layout>` gets `title="{title} — {name}"`, `description=summary` and `ogImage` = a cover image URL.
  - 404 page: big "LOST" plus a link to `/work`.

- [ ] **Step 1: Failing tests:**
  - `project.spec.ts`: on `/work/{firstSlug}`, `h1` equals the title; `#pf dt` texts equal `factRows(p).map(r=>r[0])`; `#prev` href is the last project's slug; `#next` is the second; the page `<title>` contains the title.
  - For the sample project with `client` removed (make "Dreamstate" have no client and no tools in `sample.ts`), `#pf dt` has no "Client" or "Tools".
  - `/work/nope` returns status 404.
  - `no-overflow.spec.ts` (phone project, 360px): for `/`, `/work` and every project URL, `document.documentElement.scrollWidth <= 360`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement following the mockup's `.ph`, `.pt`, `.pinfo`, `.facts`, `.story`, `.stills` and `.pnav` CSS. Titles use `overflow-wrap:anywhere` and a `clamp()` size so the 40-character title fits.
- [ ] **Step 4:** Run them. Expected: PASS.
- [ ] **Step 5:** Commit `feat: project pages and 404`.

---

### Task 7: Motion layer

**Files:**
- Create: `site/src/motion/{index,lenis,marquee,reveal,tiles,board,cursor,wipe}.ts`
- Modify: `Layout.astro` (one `<script>` importing `motion/index.ts`); remove the inline filter script from Task 5
- Test: `site/tests/e2e/motion.spec.ts`

**Interfaces:**
- Consumes: the DOM hooks from Tasks 3–6, `initFilter`, `formatTimecode`.
- Produces:
  - Each module exports `init(root:Document):Teardown` where `type Teardown=()=>void`.
  - `index.ts`:
    - On `astro:page-load`, run `filter.init` always. If `!matchMedia('(prefers-reduced-motion: reduce)').matches`, also run every motion init.
    - On `astro:before-swap`, run all teardowns, `ScrollTrigger.getAll().forEach(t=>t.kill())` and `gsap.globalTimeline.clear()`.
    - Expose `window.__motion = { triggers: () => ScrollTrigger.getAll().length }` for tests.
  - `wipe.ts`: on `astro:before-preparation`, animate `#wipe` clip-path `inset(100% 0 0 0)`→`inset(0)`, 0.6s `expo.inOut`. The label is the destination's name: "WORK", "HOME" or the project title from the link's `data-title`. On `astro:after-swap`, animate `inset(0)`→`inset(0 0 100% 0)`.
  - Behaviours and values are copied from the mockup script:
    - Marquee: 30s loop with velocity-driven `timeScale`, direction flip, up to 7×.
    - `.spin`: 8s rotation.
    - `#wh`: scale 0.55→1, scrubbed.
    - Tile clip-path wipe with 0.08s column stagger and ±6% parallax.
    - `#rv .w` colour scrub from `top 80%` to `bottom 45%`.
    - `#ap` inset 15%→0.
    - `.rl` colour + x scrub.
    - `#lt .c` rise with 0.04s stagger.
    - Board clip-path `inset(8% 10% 8% 10% round 12px)`→`inset(0 round 4px)`.
    - Prow wipe and text rise.
    - Cursor pill "View" over `.tile:not(.all)`/`.prow`, only on hover-capable devices.
    - Lenis is synced via `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(t=>lenis.raf(t*1000))`.
  - `tiles.ts`: an `IntersectionObserver` with `rootMargin:'200px'` sets `video.src=data-src` on first intersect. It plays on `mouseenter` (hover devices) or while ≥50% visible (touch), and pauses otherwise.
- Initial state rule: content is visible in CSS by default. Hidden starting states are applied only by `gsap.from`/`fromTo` at runtime, so no-JS and reduced motion show final states.

- [ ] **Step 1: Failing tests** `motion.spec.ts`:
  - On `/`, after load, `window.__motion.triggers()` > 0; record it as `n`.
  - Click Work, then `page.goBack()`; wait for `astro:page-load`; `window.__motion.triggers()` equals `n`.
  - With `reducedMotion:'reduce'`: `#htr` transform is `none` after 1s, and the colour of the last `#rv .w` equals the body text colour.
  - Navigating to `/work` makes `#wipe` visible during the transition (it is visible in a screenshot within 300ms of clicking) and hidden after 1.5s.
  - On `/work`, hovering a `.prow` makes `#cur` opacity > 0.5 (desktop project only).
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement the modules.
- [ ] **Step 4:** Run the full e2e suite (`npx playwright test`). Expected: all PASS, with no console errors (add a global `page.on('console')` assertion in a fixture `tests/e2e/fixtures.ts` used by every spec).
- [ ] **Step 5:** Commit `feat: motion layer with page-transition re-init`.

---

### Task 8: Showreel and project video playback

**Files:**
- Modify: `site/src/motion/board.ts`, `site/src/pages/work/[slug].astro`
- Create: `site/src/lib/player.ts`
- Test: `site/tests/e2e/player.spec.ts`, `site/tests/unit/player.test.ts`

**Interfaces:**
- Produces: `player.ts` with `attachHls(video:HTMLVideoElement, src:string):Promise<()=>void>`. It uses native HLS when `video.canPlayType('application/vnd.apple.mpegurl')`, otherwise `await import('hls.js')`, and returns a teardown.
- Board behaviour:
  - Click or Enter/Space toggles play. The first play swaps the preview for the full showreel via `attachHls`, unmuted, and shows native `controls` once it is playing.
  - `#playB` text switches between "Play reel" and "Pause".
  - `#rtc` and `#rbar` follow `timeupdate`.
  - The button follows the cursor with `gsap.quickTo` (0.5s `power3`), only on hover devices.

- [ ] **Step 1: Failing tests:**
  - Unit: `attachHls` uses the native path when `canPlayType` returns `'maybe'` (mock the video) and does not import hls.js.
  - E2E: on `/work`, no request to `*.m3u8` before clicking. After clicking `#board`, `#playB` reads "Pause" and `aria-label` is "Pause showreel". Pressing Enter on the focused board toggles back to "Play reel". When no showreel is configured (the sample), clicking scrolls to `#plist` and does not throw.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run them. Expected: PASS.
- [ ] **Step 5:** Commit `feat: showreel and project video playback`.

---

### Task 9: Sanity Studio and live content source

**Files:**
- Create: `studio/package.json`, `studio/sanity.config.ts`, `studio/schemas/{project,settings,index}.ts`, `site/src/lib/sanity.ts`
- Modify: `site/src/lib/content.ts` (Sanity branch)
- Test: `site/tests/unit/sanity.test.ts`

**Interfaces:**
- Schemas follow spec §7 exactly:
  - `project`: title, slug (from title), disciplines (array of strings with the 6 options, min 1), client, role[], tools[], year, summary (max 200), story (portable text), cover (array of max 1: `image` or `mux.video`, required), poster (image), gallery (array of `image`|`mux.video`), featured (bool), and `orderRank` for drag ordering (via `@sanity/orderable-document-list`).
  - `settings`: a singleton with the fields in §7, with `showreel`/`showreelPreview` as `mux.video` and `markSvg` as text.
- `sanity.ts` exports `PROJECTS_QUERY`, `SETTINGS_QUERY`, `mapProject(doc:any):Project` and `mapSettings(doc:any):Settings`.
  - Portable text → HTML via `@portabletext/to-html`.
  - Images go through `@sanity/image-url`, with width/height from the asset metadata and an LQIP.
  - Mux values map to `{kind:'video', playbackId, aspect}` from `asset->data.aspect_ratio`.
  - Missing optional fields become `undefined` or `[]`.
- `content.ts` uses `createClient({ projectId, dataset: SANITY_DATASET ?? 'production', apiVersion:'2026-11-01', useCdn:false })` at build time.

- [ ] **Step 1: Failing tests** `sanity.test.ts`: given a fixture Sanity document (`tests/unit/fixtures/project.json`) with an image cover, one mux gallery item, no client, and story blocks, `mapProject` returns `client===undefined`, `cover.kind==='image'` with numeric width/height, `gallery[0]` equal to `{kind:'video', playbackId:'XYZ', ...}`, and a `story` containing `<p>`. `mapSettings` with no `bookingUrl` returns `bookingUrl===undefined`.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement the schemas and mapping. `studio` runs with `npx sanity dev` (requires an owner account; not exercised in CI).
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS. Also run `cd studio && npx sanity build` (offline schema build). Expected: success.
- [ ] **Step 5:** Commit `feat: sanity studio schemas and content source`.

---

### Task 10: SEO, performance gate, deploy config, owner README

**Files:**
- Modify: `site/astro.config.mjs` (sitemap, `site` from `SITE_URL`), `Layout.astro` (OG/Twitter meta, canonical)
- Create: `vercel.json`, `README.md`, `site/scripts/lighthouse.mjs`
- Test: `site/tests/e2e/seo.spec.ts`

**Interfaces:**
- `lighthouse.mjs` runs Lighthouse (devDependency `lighthouse`) against `astro preview` for `/`, `/work` and one project, in mobile mode, with Chrome at `/opt/pw-browsers/chromium` and `--headless --no-sandbox`. It exits 1 if any Performance score is below 90.

- [ ] **Step 1: Failing test** `seo.spec.ts`: every page has `meta[property="og:title"]`, `meta[name=description]` and `link[rel=canonical]`. `/sitemap-index.xml` responds 200.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement the meta tags and sitemap. `vercel.json`: `{"buildCommand":"npm run build -w site","outputDirectory":"site/dist"}`. `README.md` for the owner, written in plain language:
  - How to open the dashboard.
  - How to add a project (fields explained).
  - How to upload the showreel.
  - How to mark a project as featured and reorder projects.
  - Setup: create Sanity and Mux accounts, set `SANITY_PROJECT_ID`/`SANITY_DATASET`/`SITE_URL` in Vercel, add the Sanity → Vercel deploy-hook webhook on publish, and connect a domain.
- [ ] **Step 4:** Run `npx playwright test seo` (expected PASS) and `node scripts/lighthouse.mjs` (expected exit 0, with all scores ≥ 90 printed). If a score is below 90, fix the cause (image sizes, font preload, JS weight) before continuing.
- [ ] **Step 5:** Run the full suite: `npx vitest run && npx playwright test`. Expected: all PASS.
- [ ] **Step 6:** Commit `feat: seo, perf gate, deploy config, owner guide` and push to the owner's GitHub repository.
