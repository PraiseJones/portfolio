# Portfolio Site: Design

**Status:** waiting for approval
**Date:** 2026-11-30
**Approved mockup:** https://claude.ai/artifact/Q181NuR7sicv68mej1QeRd (version 3)

## 1. Intent

This is a personal portfolio for a multidisciplinary creative. Their work covers brand design, visual design, motion design, videography, video editing and AI video. They see themselves as "a creative first": always exploring and experimenting, with storytelling that goes beyond words.

The site is a look into their world. Its job is to:

1. **Get them hired** by brands and clients. This is the main goal.
2. **Inspire** people who come just to look. This is secondary.

It has to *feel* like their work: expressive, alive and in motion. The motion comes from typography and movement, not cinematic gimmicks. In the user's words, "don't over-movie-fy it, it should just move."

## 2. Goals, non-goals, anti-goals

**Goals**
- Expressive, type-led motion on every page, driven by scrolling and hovering.
- Fast: the first screen is visible and usable in under about 1.5s on a mid-range phone over 4G. Lighthouse Performance is at least 90 on mobile.
- Smooth and responsive at every size, from phone to wide desktop.
- The owner can add, edit and reorder projects (video, stills, info) **without touching code**.
- Every project opens to show its info: client, discipline, role, tools, year, story and stills.
- A dedicated Work page with one big showreel, followed by every project.

**Non-goals (v1)**
- Blog or journal.
- A separate "Lab" or experiments section. It was dropped in review. Experiments can become a Work filter later.
- Multiple languages, e-commerce or client logins.

**Anti-goals (a failure even if it technically works)**
- Slow: heavy video autoloading, layout jumps, janky scrolling.
- "Movie-fied": acts, credits or forced cinematic sequences that get in the way of the work.
- Motion that blocks content. If JavaScript fails or the visitor prefers reduced motion, everything must still be readable and usable.
- A generic template look.

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Astro + GSAP**, content in files | Fastest, but you have to edit files to add work | Not chosen: the owner needs no-code uploads |
| **B. Next.js + GSAP + Sanity** | Dashboard editing, but heavier and slower by default | Not chosen |
| **Astro + GSAP + Sanity (hybrid)** | Static, instant pages *and* a dashboard. Publishing triggers a rebuild of about a minute | **Chosen by the user** |
| C. Plain HTML + GSAP | Leanest, but unmanageable with 50+ projects | Not chosen |

## 4. Decided stack

- **Astro** (static output) builds the site. Each page ships as HTML, with JavaScript only for motion.
- **GSAP 3** with **ScrollTrigger** runs the animation. The user suggested GSAP; it is now free, including its plugins.
- **Lenis** gives smooth scrolling and is synced to ScrollTrigger. *(Builder's call; it can be dropped if it hurts performance.)*
- **Sanity** is the content dashboard (Sanity Studio, hosted by Sanity).
- **Mux** hosts video through the official Sanity Mux plugin. The owner uploads video inside the dashboard, and it streams with adaptive quality (HLS). *Pricing to be confirmed with the owner before setup.*
- **Sanity image CDN** serves stills, with automatic resizing and WebP/AVIF.
- **Hosting:** Vercel or Netlify (free tier). A Sanity publish webhook triggers a rebuild.

## 5. Visual language (from the mockup and the owner's reference)

- **Colour:** warm stone background `#d9d7d2`, near-black ink `#1b1b1a`, grey `#9d9b96` for text that hasn't "filled in" yet, lines `#c4c2bd`. Dark mode is the same idea at night (`#141413` / `#e9e7e2`). The work supplies all the colour; the interface has no accent colour.
- **Type:** Inter Tight 500 for display (huge, tight tracking `-0.04em`, line-height 0.9) and Inter for text. Fonts are self-hosted and subset.
- **Mark:** a 12-petal flower/spark glyph that spins. This is a **placeholder until the owner supplies their own logo or mark**.
- **Layout:** full-bleed tight media grids (6px gaps, 3px radius), giant headings, small 12–13px labels, black pill buttons.

## 6. Pages and behaviour

### 6.1 Home
1. **Nav (sticky):** mark, Home / Work / About, and a "Book a call" pill.
2. **Hero:** a giant marquee that loops forever: `NAME ✳ — [tilted portrait] CREATIVE — MOTION ✳ FILM — BRAND —`. Scroll speed speeds it up, and scrolling back up reverses its direction. Below it: a two-column intro (who you are / your disciplines), then a meta row (availability, location, socials).
3. **WORKS ©21—26:** the heading grows from 55% to 100% as you scroll.
4. **Selected work grid:** 8 projects marked "featured" in Sanity, plus a tall black "View all work, N projects + showreel →" tile. Tiles wipe open, drift slightly on scroll, and play a muted preview loop on hover (on touch: while in view). A cursor pill reads "View".
5. **About:** a paragraph that fills in word by word, grey to ink, as you scroll. The portrait frame opens up at the same time.
6. **What I do:** six disciplines in big type, each sliding in and darkening.
7. **LET'S TALK** (shared with the Work page): letters rise in one by one, then the email and "Book a call".

### 6.2 Work (`/work`)
1. **WORK (N):** a giant title with the live project count.
2. **Showreel board:** a full-width 16:9 frame that grows from a rounded inset to edge-to-edge on scroll. It shows a muted preview loop. A big round "Play reel" button follows the cursor inside the frame. Clicking plays the full showreel with sound, with a timecode and progress bar. On touch, the button stays centred.
3. **Sticky filter bar:** All / Brand / Motion / Video / AI / Stills, plus "Showing X of N". Filtering animates the rows.
4. **Project rows:** one per project, with media on alternating sides. Each shows number / discipline / year, the title, role tags, a short summary and "View project". Media wipes open; the text rises in.

### 6.3 Project page (`/work/[slug]`)
A real, shareable page, also reached with a full-screen wipe transition. It contains:
- The hero video or still, edge to edge.
- The title in giant type.
- Facts: client, discipline, role, tools, year (empty fields are hidden).
- The story, then a gallery of stills, frames and extra video.
- Previous / Next project, then LET'S TALK.

### 6.4 Page transitions
Moving between pages uses a full-screen ink wipe showing the destination name (WORK / HOME / project title), then the new page's entrance animation. *(Builder's call: Astro View Transitions or a small custom router. Either way, direct URLs must work and the browser Back button must behave.)*

## 7. Content model (Sanity)

**`project`**
- `title`, `slug`
- `discipline`: one of Brand, Visual, Motion, Video, AI, Stills (multi-select allowed; the first is primary)
- `client`, `role` (list of strings), `tools` (list), `year`
- `summary` (1–2 sentences, for rows), `story` (rich text)
- `cover`: a Mux video *or* an image (required). The video is used as the muted hover/preview loop.
- `gallery`: an ordered list of images and/or Mux videos
- `featured` (boolean, for the home grid) and `order` (drag-to-reorder)

**`settings` (single document)**
- Name, intro line, disciplines line, location, availability, email, booking link, socials
- Portrait image, about text
- Showreel (Mux video) and showreel preview loop
- Logo/mark (SVG, optional; falls back to the placeholder glyph)

## 8. Performance rules

- Video never autoloads full files. Previews are short, low-bitrate Mux renditions loaded only when close to the viewport, with a poster frame first. The full showreel loads only on Play.
- Images are responsive (`srcset`), lazy below the fold, and in AVIF/WebP.
- One JS bundle for motion, deferred. No framework runtime on the client.
- Fonts are self-hosted and subset, using `font-display: swap`, with the display face preloaded.
- Only `transform`, `opacity` and `clip-path` are animated. Filtered or blended elements are never animated.

## 9. Accessibility and resilience

- `prefers-reduced-motion`: no marquee movement, no scrubbing. Content is shown immediately and the marquee becomes static or scrollable.
- Without JavaScript: every page is fully readable and navigable.
- Keyboard: tiles and rows are links; the project page and showreel controls are keyboard-usable; Esc and arrow keys work where relevant.
- Video has controls when playing with sound. Text contrast is AA on both themes.

## 10. Calls I made (check these)

1. **Lenis** for smooth scroll (removable).
2. **Project pages are real URLs** (`/work/slug`), not just an overlay as in the mockup, so they can be shared and indexed. They keep the same wipe-in feel.
3. **Hosting on Vercel** unless the owner prefers Netlify.
4. **"Book a call"** links to a booking URL set in the dashboard (for example Calendly). Until one is set, it falls back to email.
5. **Contact is email plus a booking link.** No contact form in v1.
6. **Dark mode** follows the visitor's system setting, with no toggle.
7. **SEO basics:** titles, descriptions, Open Graph images per project, and a sitemap.

## 11. Left to the owner (doesn't block building)

- Their name, logo/mark, portrait, bio copy, location, email, socials and booking link.
- The showreel and the ~50 projects (uploaded through the dashboard after launch).
- A Sanity account, a Mux account (confirm pricing) and a domain name.

## 12. Left to the builder

- The exact easing and timing values (match the mockup's feel).
- Astro View Transitions versus a custom router for the wipe.
- Grid packing logic for mixed tall and regular tiles.
