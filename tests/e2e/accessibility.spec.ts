import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

for (const route of ['/', '/this-page-does-not-exist']) {
  test(`no axe violations on ${route}`, async ({ page }) => {
    await page.goto(route)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice'])
      .analyze()
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([])
  })
}

test('skip link is the first stop and moves focus to main content', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not tab to links by default')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main-content$/)
  await expect(page.locator('#main-content')).toBeFocused()
})

test('keyboard focus has a visible outline', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit does not tab to links by default')
  await page.goto('/')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')

  const focused = page.locator(':focus')
  await expect(focused).toHaveAttribute('href', '#top')
  const outline = await focused.evaluate((el) => {
    const style = getComputedStyle(el)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  expect(outline.style).not.toBe('none')
  expect(outline.width).toBeGreaterThanOrEqual(2)
})

test('reduced motion disables smooth scrolling and transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const styles = await page.evaluate(() => {
    const card = document.querySelector('.project-card')
    return {
      scroll: getComputedStyle(document.documentElement).scrollBehavior,
      transition: card ? getComputedStyle(card).transitionDuration : '',
    }
  })
  expect(styles.scroll).toBe('auto')
  expect(styles.transition.length).toBeGreaterThan(0)
  for (const duration of styles.transition.split(',')) {
    expect(parseFloat(duration)).toBeLessThanOrEqual(0.001)
  }
})
