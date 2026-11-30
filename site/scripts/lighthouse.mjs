// Performance gate: builds, serves dist/, runs Lighthouse (mobile) on key pages, fails under 90.
// Run: npm run perf   (set CHROME_PATH to use a specific Chrome; defaults to Playwright's Chromium)
import { spawn, execSync } from 'node:child_process';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const PORT = 4501, MIN = 90;
const pages = ['/', '/work', '/work/northbound'];

execSync('npm run build', { stdio: 'inherit' });
const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--ignore-lock'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));

const { chromium } = await import('playwright');
const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH || chromium.executablePath(), chromeFlags: ['--headless', '--no-sandbox'] });
let failed = false;
try {
  for (const p of pages) {
    const r = await lighthouse(`http://localhost:${PORT}${p}`, { port: chrome.port, onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], output: 'json', logLevel: 'error' });
    const c = r.lhr.categories;
    const score = k => Math.round(c[k].score * 100);
    const a = r.lhr.audits;
    console.log(`${p.padEnd(18)} perf ${score('performance')}  a11y ${score('accessibility')}  bp ${score('best-practices')}  seo ${score('seo')}  | LCP ${a['largest-contentful-paint'].displayValue}  CLS ${a['cumulative-layout-shift'].displayValue}  TBT ${a['total-blocking-time'].displayValue}`);
    if (score('performance') < MIN) failed = true;
  }
} finally {
  await chrome.kill();
  server.kill();
}
if (failed) { console.error(`\nPerformance below ${MIN} on at least one page.`); process.exit(1); }
console.log(`\nAll pages ≥ ${MIN}.`);
