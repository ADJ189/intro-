import { test, expect } from '@playwright/test'

const projects = [
  {
    name: 'CompressZ',
    repo: 'https://github.com/ADJ189/CompressZ',
    live: null,
  },
  {
    name: 'Session Clock',
    repo: 'https://github.com/ADJ189/Session-clock',
    live: 'https://accurate-time.pages.dev',
  },
  {
    name: 'Cinematch',
    repo: 'https://github.com/ADJ189/Cinematch',
    live: null,
  },
  {
    name: 'CompressF',
    repo: 'https://github.com/ADJ189/CompressF',
    live: null,
  },
] as const

test.describe('home page', () => {
  test('renders content, metadata, and zero client-side scripts', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)

    await expect(page).toHaveTitle('ADJ — Independent developer')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /ADJ builds browser tools/,
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://intro-811.pages.dev/',
    )
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://intro-811.pages.dev/og.png',
    )
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    )
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg')
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)

    await expect(page.locator('h1')).toContainText('Useful tools.')
    await expect(page.getByRole('heading', { level: 2, name: 'Selected work' })).toBeVisible()
    await expect(page.locator('.project-card')).toHaveCount(projects.length)
    await expect(page.locator('main#main-content')).toBeVisible()
    await expect(page.locator('script')).toHaveCount(0)
  })

  test('project cards expose accurate repository and live links in new tabs', async ({ page }) => {
    await page.goto('/')

    for (const project of projects) {
      const card = page
        .locator('.project-card')
        .filter({ has: page.getByRole('heading', { name: project.name, exact: true }) })
      await expect(card, project.name).toHaveCount(1)

      const repo = card.getByRole('link', { name: /^Repository/ })
      await expect(repo).toHaveAttribute('href', project.repo)
      await expect(repo).toHaveAttribute('target', '_blank')
      await expect(repo).toHaveAttribute('rel', /noopener/)
      await expect(repo).toHaveAttribute('rel', /noreferrer/)

      const previewLabel = project.live
        ? `Open ${project.name} live demo in a new tab`
        : `Open ${project.name} repository on GitHub in a new tab`
      const preview = card.getByRole('link', { name: previewLabel, exact: true })
      await expect(preview).toHaveAttribute('href', project.live ?? project.repo)
      await expect(preview).toHaveAttribute('target', '_blank')
      await expect(preview).toHaveAttribute('rel', /noopener/)
      await expect(preview).toHaveAttribute('rel', /noreferrer/)

      const live = card.getByRole('link', { name: /^Live demo/ })
      if (project.live) {
        await expect(live).toHaveAttribute('href', project.live)
        await expect(live).toHaveAttribute('target', '_blank')
        await expect(live).toHaveAttribute('rel', /noopener/)
        await expect(live).toHaveAttribute('rel', /noreferrer/)
      } else {
        await expect(live).toHaveCount(0)
      }
    }
  })

  test('every external link opens safely in a new tab', async ({ page }) => {
    await page.goto('/')
    const externalLinks = page.locator('a[href^="http"]')
    const count = await externalLinks.count()
    expect(count).toBeGreaterThan(0)

    for (let i = 0; i < count; i++) {
      const link = externalLinks.nth(i)
      await expect(link).toHaveAttribute('target', '_blank')
      const rel = (await link.getAttribute('rel')) ?? ''
      expect(rel).toContain('noopener')
      expect(rel).toContain('noreferrer')
    }
  })

  test('has no horizontal overflow across viewport widths', async ({ page }) => {
    for (const width of [320, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0)
    }
  })

  test('interactive links meet the 44px minimum target height', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    const links = page.locator('header a, .hero-actions a, .preview, .card-links a, footer a')
    const count = await links.count()
    expect(count).toBeGreaterThan(0)

    for (let i = 0; i < count; i++) {
      const link = links.nth(i)
      const box = await link.boundingBox()
      expect(box, `bounding box for link ${i}`).not.toBeNull()
      expect(box!.height, (await link.innerText()).trim()).toBeGreaterThanOrEqual(43.5)
    }
  })

  test('unknown routes render a branded 404 page with noindex', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle('Page not found — ADJ')
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found.' })).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
    await expect(page.locator('main#main-content')).toBeVisible()

    await page.getByRole('link', { name: 'Return home' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Useful tools.')
  })
})
