const { test, expect } = require('@playwright/test')
const {
  ARTICLE,
  watchErrors,
  overlayOn,
  pressTool,
  visit,
  hydrated,
} = require('./helpers')

/** The outlined parts whose component has this name. */
const partsOf = (page, name) =>
  page.locator(
    `.druxt-example-part__box[aria-label="Show the code of ${name}"]`,
  )

// The overlay is restored after hydration, so a page with it on still
// re-renders: the Edit tab, the menu and the debug panel keep working. It
// once did not, and every control on every node page went dead.
test.describe('components overlay', () => {
  test('a node page with the overlay on hydrates and its Edit tab works', async ({
    page,
  }) => {
    await overlayOn(page)
    const errors = watchErrors(page)
    await visit(page, ARTICLE)
    await expect(partsOf(page, 'DruxtEntity').first()).toBeVisible()
    // While it is on, a click on the page chooses the part under it.
    const tab = page.locator('.page-tabs__tab').nth(1)
    await tab.click()
    const panel = page.locator('.druxt-example-panel--code')
    await expect(panel).toBeVisible()
    await expect(tab).not.toHaveClass(/is-active/)
    await panel.getByRole('button', { name: 'Close' }).click()
    // Off again, the page has its clicks back.
    await pressTool(page, 'components')
    await tab.click()
    await expect(tab).toHaveClass(/is-active/)
    await expect(page.locator('.edit-form')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('the parts name the form and its fields on the contact page', async ({
    page,
  }) => {
    await overlayOn(page)
    await visit(page, '/en/contact')
    // The form fills its block and region, so the three have one outline. It
    // names them all when the pointer is on it, each with its theme's wrapper.
    await page.locator('.form-page__title').hover()
    await expect(
      page.locator('.druxt-example-part__name', {
        hasText: /^\s*DruxtEntityForm\b/,
      }),
    ).toBeVisible()
    await expect
      .poll(() => partsOf(page, 'DruxtField').count())
      .toBeGreaterThan(2)
  })

  test('the switch turns the overlay on and off, before and after a reload', async ({
    page,
  }) => {
    const on = () => page.locator('.druxt-example-parts')
    const toggle = () => pressTool(page, 'components')
    await visit(page, '/en')
    await expect(on()).toHaveCount(0)
    await toggle()
    await expect(on()).toHaveCount(1)
    await expect(page.locator('.druxt-example-part__box').first()).toBeVisible()
    await toggle()
    await expect(on()).toHaveCount(0)
    await expect(page.locator('.druxt-example-part__box')).toHaveCount(0)

    // Persisted on, then off again after a reload: the outlines must go too.
    await toggle()
    await page.reload()
    await hydrated(page)
    await expect(on()).toHaveCount(1)
    await toggle()
    await expect(on()).toHaveCount(0)
    await expect(page.locator('.druxt-example-part__box')).toHaveCount(0)
  })

  test('the phone menu opens on the Entity Explorer too', async ({ page }) => {
    await visit(page, '/entity-explorer')
    const menu = page.locator('button[aria-label="Open menu"]')
    if (!(await menu.isVisible())) return
    await menu.click()
    await expect(page.locator('#menu')).toBeVisible()
  })

  test('the Entity Explorer ends in the site footer', async ({ page }) => {
    // The plain layout once wrapped the bottom region in nothing: pale
    // links on paper, unreadable.
    await visit(page, '/entity-explorer')
    const footer = page.locator('.site-footer')
    await expect(footer).toBeVisible()
    await expect(footer.locator('a').first()).toBeVisible()
  })

  test('the name of a part never covers the tab it is pointed at from', async ({
    page,
  }) => {
    await overlayOn(page)
    await visit(page, ARTICLE)
    await expect(partsOf(page, 'DruxtEntity').first()).toBeVisible()
    const tab = await page.locator('.page-tabs__tab').nth(1).boundingBox()
    const [x, y] = [tab.x + tab.width / 2, tab.y + tab.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.move(x + 1, y)
    await expect(page.locator('.druxt-example-part__label')).toHaveCount(1)
    const hit = await page.evaluate(
      ([left, top]) =>
        (document.elementFromPoint(left, top) || {}).className || '',
      [x, y],
    )
    expect(hit).toContain('page-tabs__tab')
  })
})
