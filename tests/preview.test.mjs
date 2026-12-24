import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { join } from 'node:path'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4321'

test('preview serves the homepage with landmarks and project links', async () => {
  const response = await fetch(base)
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /<main\b/)
  assert.match(html, /Skip to main content/)
  assert.match(html, /rel="canonical" href="https:\/\/intro-811\.pages\.dev\/"/)
  assert.match(html, /property="og:image" content="https:\/\/intro-811\.pages\.dev\/og\.png"/)
  assert.match(html, /name="twitter:card" content="summary_large_image"/)
  for (const name of ['CompressZ', 'Session Clock', 'Cinematch', 'CompressF']) {
    assert.ok(html.includes(name), name)
  }
  assert.match(html, /https:\/\/github.com\/ADJ189\/CompressZ/)
  assert.match(html, /https:\/\/accurate-time.pages.dev/)
  assert.match(html, /target="_blank"/)
  assert.match(html, /rel="noopener noreferrer"/)
  assert.doesNotMatch(html, /<script\b/)
})

test('built page references existing local assets', async () => {
  const html = await readFile('dist/index.html', 'utf8')
  const assets = [...html.matchAll(/(?:href|src)="(\/(?!\/)[^"]+)"/g)]
  assert.ok(assets.length > 0)
  for (const [, path] of assets) await access(join('dist', path.split(/[?#]/)[0]))
})

test('custom not-found page is generated and marked noindex', async () => {
  const html = await readFile('dist/404.html', 'utf8')
  assert.match(html, /Page not found/)
  assert.match(html, /Return home/)
  assert.match(html, /name="robots" content="noindex"/)
  assert.doesNotMatch(html, /rel="canonical"/)
})

test('security and crawler files are emitted', async () => {
  for (const file of [
    '_headers',
    'robots.txt',
    'sitemap.xml',
    'og.png',
    'favicon.svg',
    '.well-known/security.txt',
  ]) {
    await access(join('dist', file))
  }
  const headers = await readFile('dist/_headers', 'utf8')
  assert.match(headers, /Content-Security-Policy:/)
  assert.match(headers, /frame-ancestors 'none'/)
  assert.match(headers, /script-src 'none'/)
  assert.match(headers, /X-Content-Type-Options: nosniff/)
})
