import { mkdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { chromium } from '@playwright/test'

const root = resolve(import.meta.dirname, '..')
const font = async (path) => (await readFile(resolve(root, path))).toString('base64')

const [displayFont, bodyFont, monoFont] = await Promise.all([
  font('node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2'),
  font('node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2'),
  font('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'),
])

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'Bricolage'; font-weight: 700; src: url(data:font/woff2;base64,${displayFont}) format('woff2'); }
  @font-face { font-family: 'Inter'; font-weight: 400; src: url(data:font/woff2;base64,${bodyFont}) format('woff2'); }
  @font-face { font-family: 'Mono'; font-weight: 400; src: url(data:font/woff2;base64,${monoFont}) format('woff2'); }
  * { box-sizing: border-box; }
  body {
    margin: 0; width: 1200px; height: 630px; overflow: hidden;
    background: radial-gradient(ellipse at 82% 18%, #2b2347 0%, #101116 62%);
    color: #f2f1f7; font-family: 'Inter', sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 64px 72px;
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .mark { font-family: 'Bricolage', sans-serif; font-weight: 700; font-size: 40px; letter-spacing: -0.06em; }
  .mark span { color: #b2a4ff; }
  .tag { font-family: 'Mono', monospace; font-size: 18px; color: #a7a5b8; }
  h1 { margin: 0; font-family: 'Bricolage', sans-serif; font-weight: 700; font-size: 86px; line-height: 1.02; letter-spacing: -0.045em; }
  h1 span { color: #b2a4ff; }
  p { margin: 22px 0 0; max-width: 760px; font-size: 26px; line-height: 1.5; color: #b9b7c9; }
  .bottom { display: flex; justify-content: space-between; align-items: flex-end; }
  .projects { display: flex; gap: 12px; }
  .projects span { border: 1px solid #3a3b4d; border-radius: 8px; padding: 9px 14px; font-family: 'Mono', monospace; font-size: 17px; color: #d6d4e4; }
  .url { font-family: 'Mono', monospace; font-size: 18px; color: #8e8ca3; }
</style>
</head>
<body>
  <div class="top">
    <div class="mark">ADJ<span>.</span></div>
    <div class="tag">Independent developer</div>
  </div>
  <div>
    <h1>Useful tools.<br /><span>Considered interfaces.</span></h1>
    <p>Browser tools for file compression, focused work and finding your next watch.</p>
  </div>
  <div class="bottom">
    <div class="projects"><span>CompressZ</span><span>Session Clock</span><span>Cinematch</span><span>CompressF</span></div>
    <div class="url">intro-811.pages.dev</div>
  </div>
</body>
</html>`

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const output = resolve(root, 'public/og.png')
  await mkdir(dirname(output), { recursive: true })
  await page.screenshot({ path: output, type: 'png' })
  console.log(`Generated ${output}`)
} finally {
  await browser.close()
}
