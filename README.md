# Portfolio

My portfolio site: brand, motion, film, editing and AI video. The type moves as you scroll, the work plays when you hover it, and every project has its own page.

- **The site** (`site/`) is built with Astro and GSAP. Pages are plain, fast HTML; the motion is layered on top.
- **The dashboard** (`studio/`) is Sanity Studio. It's where you add and edit work without touching code.
- **Videos** are hosted on Mux, which streams them at the right quality for each visitor.

Until the dashboard is connected, the site shows built-in **sample content** (the colourful shapes and "Your Name").

---

## Using the dashboard (day to day)

Open your Studio. You'll get its address when you deploy it (step 4 below), and it looks like `https://your-name.sanity.studio`.

### Add a project
1. Go to **Projects (drag to reorder)** and click **+**.
2. Fill in:
   - **Title**: the project name.
   - **Link name**: click *Generate*. This becomes `yoursite.com/work/link-name`.
   - **Disciplines**: tick one or more. The **first** one is the main discipline shown on cards.
   - **Client, Your role, Tools, Year**: optional. Anything left empty is simply not shown.
   - **Short summary**: one or two sentences for the Work page.
   - **The story**: the longer write-up on the project page.
   - **Cover**: upload **one** video *or* one image. A video plays silently when someone hovers the card.
   - **Poster image**: if the cover is a video, this image shows before it starts.
   - **Gallery**: extra stills and videos for the project page.
   - **Show on home page**: tick it to feature the project. The first 8 featured projects appear on the home page.
3. Click **Publish**. The live site rebuilds itself in about a minute.

### Reorder projects
Drag them up and down in **Projects (drag to reorder)**. That order is used everywhere on the site.

### Your details and showreel
Open **Site settings** to set your name, intro, location, email, booking link (for example Calendly), socials, portrait, about text and logo.

- **Showreel**: the full video with sound. It plays when someone clicks the big board on the Work page.
- **Showreel preview loop**: a short, silent 5–10 second loop that plays in the board before anyone presses play. It's optional; if you leave it empty, the showreel itself is used silently.

Tips for videos: export H.264 MP4 at 1080p. Mux handles the rest, so there's no need to compress further.

---

## One-time setup

You need free accounts at **Sanity** (sanity.io), **Mux** (mux.com) and **Vercel** (vercel.com). Check Mux's current pricing first: it bills by minutes stored and watched, which is usually small for a portfolio.

1. **Create the Sanity project**
   ```bash
   cd studio
   npx sanity init --env
   ```
   Choose *Create new project* and dataset `production`. Note the **project ID** it prints.
2. **Tell the Studio its project**: create `studio/.env` with:
   ```
   SANITY_STUDIO_PROJECT_ID=yourProjectId
   SANITY_STUDIO_DATASET=production
   ```
3. **Connect Mux**: run `npm run dev` in `studio/`, open the Studio, start uploading a video, and paste a Mux **access token** when asked. Create the token in the Mux dashboard under *Settings → Access Tokens*, with Mux Video read + write.
4. **Deploy the Studio**: `npx sanity deploy` (in `studio/`). This gives you your dashboard URL.
5. **Deploy the site on Vercel**: import this GitHub repository; `vercel.json` already holds the build settings. Add these environment variables:
   - `SANITY_PROJECT_ID`: your project ID
   - `SANITY_DATASET`: `production`
   - `SITE_URL`: your domain, for example `https://yourname.com`
6. **Auto-rebuild on publish**:
   1. In Vercel, go to *Settings → Git → Deploy Hooks*, create a hook and copy its URL.
   2. In Sanity, go to *manage.sanity.io → API → Webhooks*, add that URL and trigger it on create, update and delete.
7. **Domain**: in Vercel, go to *Settings → Domains*.

Once `SANITY_PROJECT_ID` is set, the site stops using sample content and builds from your dashboard. Create the **Site settings** document before your first build.

---

## For developers

```bash
npm install
npm run dev -w site          # local site on http://localhost:4321
npm run test -w site         # unit (Vitest) + end-to-end (Playwright) tests
npm run perf -w site         # Lighthouse gate: fails if mobile performance < 90
cd studio && npm run dev     # local dashboard
```

- Content comes from `site/src/lib/content.ts`, which returns the sample data when `SANITY_PROJECT_ID` is unset.
- The motion lives in `site/src/motion/`. Each module sets itself up on every page load and is torn down before the next page swaps in. Under *reduce motion*, everything is static and fully readable.
- To regenerate the sample images, run `node site/scripts/make-samples.mjs`.
- Design spec: `docs/superpowers/specs/`. Build plan: `docs/superpowers/plans/`.
