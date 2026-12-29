/* cspell:disable */
const { test, expect } = require('@playwright/test')
const {
  ARTICLE,
  RECIPE,
  openEdit,
  openSearch,
  pressTool,
  visit,
} = require('./helpers')

// The tools every Druxt example shares, on this one: the bar, "Try it", the
// notes, and the components with their code. They speak the page's language,
// and follow it when it changes with no page load.

const shown = (page, selector) => page.locator(`${selector}:visible`)
const guide = (page) => shown(page, '.druxt-example-panel--guide')
const code = (page) => shown(page, '.druxt-example-panel--code')

/** Errors and Vue's hydration warnings, as the console has them. */
function watchConsole(page) {
  const said = []
  page.on('pageerror', (error) => said.push(String(error)))
  page.on('console', (message) => {
    const text = message.text()
    if (/hydrat|mismatch|Vue warn|TypeError/i.test(text)) said.push(text)
  })
  return said
}

/** Change language with the switch the width shows, as a reader does. */
async function changeLanguage(page, langcode) {
  const link = (place) =>
    page.locator(`.${place} a[hreflang="${langcode}"]:visible`).first()
  if (await page.locator('.masthead__lang').first().isVisible()) {
    await link('masthead__lang').click()
  } else {
    await page.locator('.masthead__toggle').click()
    await page.locator('#menu a[hreflang="' + langcode + '"]').click()
    await page.locator('.drawer__close').click()
    await expect(page.locator('#menu')).toBeHidden()
  }
  await page.waitForURL((url) => url.pathname.startsWith(`/${langcode}`))
}

test.describe('example tools', () => {
  test('the bar is one row that fits, at every width', async ({ page }) => {
    await visit(page, '/es')
    for (const width of [320, 390, 768, 985, 1280, 1600]) {
      await page.setViewportSize({ width, height: 860 })
      await expect(async () => {
        const [height, over] = await page.evaluate(() => {
          const bar = document.querySelector('.druxt-example-bar')
          return [
            bar.getBoundingClientRect().height,
            document.documentElement.scrollWidth - window.innerWidth,
          ]
        })
        expect(height, `height at ${width}`).toBeLessThanOrEqual(53)
        expect(over, `overflow at ${width}`).toBeLessThanOrEqual(0)
      }).toPass({ timeout: 5000 })
      await expect(shown(page, '.druxt-example-bar__guide')).toHaveCount(1)
      await expect(shown(page, '.druxt-example-bar__menu')).toHaveCount(1)
    }
  })

  test('the name lists the live examples, in the page language', async ({
    page,
  }) => {
    await visit(page, '/en')
    const menu = page.locator('.druxt-example-bar__examples')
    const button = menu.locator('> summary')
    const other = menu.locator('a[href="https://commerce.demo.druxtjs.org"]')
    await button.click()
    await expect(other).toBeVisible()
    await expect(other).not.toHaveAttribute('target', '_blank')
    await expect(menu).toContainText('A food magazine, in two languages')
    // This one is marked, and one that is not live yet is left out.
    await expect(menu.locator('[aria-current]')).toContainText('Umami')
    await expect(menu).not.toContainText('LocalGov')
    await page.keyboard.press('Escape')
    await expect(other).toBeHidden()
    await expect(button).toBeFocused()
    await changeLanguage(page, 'es')
    await button.click()
    await expect(menu).toContainText('Una revista gastronómica, en dos idiomas')
    // One menu at a time.
    await page.locator('.druxt-example-bar__menu > summary').click()
    await expect(other).toBeHidden()
  })

  test('the bar sticks above the menu row, and hides no anchor', async ({
    page,
  }) => {
    await visit(page, RECIPE)
    await page.evaluate(() => window.scrollTo(0, 900))
    await expect(async () => {
      const [bar, row] = await page.evaluate(() =>
        ['.druxt-example-bar', '.masthead__row'].map((selector) =>
          document.querySelector(selector).getBoundingClientRect().toJSON(),
        ),
      )
      expect(bar.top).toBe(0)
      expect(Math.abs(row.top - bar.bottom)).toBeLessThanOrEqual(1)
    }).toPass({ timeout: 5000 })
    // An anchor lands below both.
    const gap = await page.evaluate(async () => {
      const heading = document.querySelector('.view-modes, .learn-grid')
      heading.id = 'anchor'
      window.location.hash = 'anchor'
      await new Promise((resolve) => setTimeout(resolve, 600))
      return (
        heading.getBoundingClientRect().top -
        document.querySelector('.masthead').getBoundingClientRect().bottom
      )
    })
    expect(gap).toBeGreaterThanOrEqual(0)
  })

  test('the outlines leave the page its width, and the menu its place', async ({
    page,
  }) => {
    await visit(page, '/en')
    await pressTool(page, 'components')
    await expect(page.locator('.druxt-example-part__box').first()).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0)
    // The same switch turns them off.
    await pressTool(page, 'components')
    await expect(page.locator('.druxt-example-part__box')).toHaveCount(0)
  })

  test('nothing opens by itself, and Try it speaks the page language', async ({
    page,
  }) => {
    const said = watchConsole(page)
    await visit(page, '/en')
    await expect(shown(page, '.druxt-example-panel')).toHaveCount(0)
    await pressTool(page, 'guide')
    await expect(guide(page)).toContainText('Put the quickest recipes first')
    await expect(guide(page)).toContainText("sort: 'time',")

    // Every step, by its button: its file and its new line.
    await changeLanguage(page, 'es')
    await expect(guide(page)).toContainText(
      'Pon primero las recetas más rápidas',
    )
    await expect(guide(page)).not.toContainText('Put the quickest')
    await expect(
      guide(page).getByRole('link', { name: 'Ir a las recetas' }),
    ).toHaveAttribute('href', '/es/recipes')
    expect(said).toEqual([])
  })

  test('Show me lights the language switch, or the menu that has it', async ({
    page,
  }) => {
    await visit(page, '/en')
    await pressTool(page, 'guide')
    await guide(page)
      .getByRole('button', { name: 'Change a word in Spanish' })
      .click()
    await guide(page).getByRole('button', { name: 'Show me' }).click()
    const lit = shown(page, '.druxt-example-lit')
    await expect(lit).toHaveCount(1)
    await expect(lit).toHaveClass(/masthead__(lang|toggle)/)
  })

  test('the notes follow the language, and hide on every page', async ({
    page,
  }) => {
    const said = watchConsole(page)
    await visit(page, RECIPE)
    const note = page.locator('.learn-grid .druxt-example-note')
    await expect(note).toContainText('One component file renders every recipe')
    await expect(note).toContainText('Show the code')
    await changeLanguage(page, 'es')
    await expect(note).not.toContainText('One component file')
    await expect(note).toContainText('Ver el código')

    await pressTool(page, 'notes')
    await expect(shown(page, '.druxt-example-note')).toHaveCount(0)
    await visit(page, '/en')
    await expect(shown(page, '.druxt-example-note')).toHaveCount(0)
    // Nor the empty band that held one.
    await expect(shown(page, '.band--note')).toHaveCount(0)
    expect(said).toEqual([])
  })

  test('raw JSON:API asks for the page in its own language', async ({
    page,
  }) => {
    await visit(page, RECIPE)
    const note = page.locator('.learn-grid .druxt-example-note')
    const answer = note.locator('.druxt-example-json')
    await note.getByRole('button', { name: 'Raw JSON:API' }).click()
    await expect(note).toContainText('/en/jsonapi/node/recipe/')
    await expect(answer).toContainText('Crema catalana')
    // The page is drawn anew in the other language, its notes folded.
    await changeLanguage(page, 'es')
    await expect(answer).toHaveCount(0)
    await note.getByRole('button', { name: 'JSON:API sin procesar' }).click()
    await expect(note).toContainText('/es/jsonapi/node/recipe/')
    await expect(answer).toBeVisible()
  })

  test('a part of the page shows the file that drew it', async ({ page }) => {
    const said = watchConsole(page)
    await visit(page, RECIPE)
    const note = page.locator('.learn-grid .druxt-example-note')
    await note.getByRole('link', { name: 'Show the code' }).click()
    await expect(code(page)).toContainText('recipe/Full.vue')
    await expect(code(page)).toContainText('field_number_of_servings')
    await changeLanguage(page, 'es')
    await expect(code(page)).toContainText('Abrir en GitHub')
    await page.keyboard.press('Escape')
    expect(said).toEqual([])
  })

  test('the outlines stay on through a change of language', async ({
    page,
  }) => {
    await visit(page, '/en')
    await pressTool(page, 'components')
    const parts = page.locator('nav.druxt-example-parts')
    await expect(parts.locator('button').first()).toBeVisible()
    // A click on the page chooses a part while they are on, the language
    // switch included, so the router changes the page here.
    await page.evaluate(() => window.$nuxt.$router.push('/es'))
    await page.waitForURL(/\/es$/)
    await expect(parts).toHaveCount(1)
    await expect(parts.locator('button').first()).toHaveAttribute(
      'aria-label',
      /^Ver el código de/,
    )
  })

  test('the panels leave while the site has a panel of its own open', async ({
    page,
  }) => {
    await visit(page, '/en')
    await pressTool(page, 'guide')
    await expect(guide(page)).toBeVisible()
    await openSearch(page)
    const field = page.locator('#search input:focus, #menu input:focus')
    await expect(field).toHaveCount(1)
    await expect(guide(page)).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(field).toHaveCount(0)
    await expect(guide(page)).toBeVisible()
  })

  test('the panels come back when a dialog goes with its page', async ({
    page,
  }) => {
    await openEdit(page, ARTICLE)
    await pressTool(page, 'guide')
    await expect(guide(page)).toBeVisible()
    // The panel is over the button on a phone.
    await page
      .locator('.edit-media__actions button')
      .first()
      .evaluate((button) => button.click())
    const dialog = page.locator('.modal.show')
    await expect(dialog).toBeVisible()
    await expect(guide(page)).toHaveCount(0)
    await page.evaluate(() => window.$nuxt.$router.push('/en'))
    await expect(dialog).toHaveCount(0)
    await expect(guide(page)).toBeVisible()
  })

  test('the code sample on the front page is in colour', async ({ page }) => {
    await visit(page, '/en')
    const band = page.locator('.band--note')
    await expect(
      band.locator('.druxt-example-code--tag').first(),
    ).toBeAttached()
  })

  test('the tools work on the game pages', async ({ page }) => {
    const said = watchConsole(page)
    await visit(page, '/play')
    await expect(shown(page, '.druxt-example-bar')).toHaveCount(1)
    await pressTool(page, 'components')
    const part = page.locator('nav.druxt-example-parts button').first()
    await expect(part).toBeAttached()
    await page.keyboard.press('Escape')
    await pressTool(page, 'guide')
    await expect(guide(page)).toBeVisible()
    expect(said).toEqual([])
  })
})

/** Scroll down, and wait for the masthead to have closed up. */
async function scrollDown(page, by = 900) {
  await page.evaluate((top) => window.scrollTo(0, top), by)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(by)
}

/** What stays of the masthead below the bar, and what the bar covers. */
const stuck = (page) =>
  page.evaluate(() => {
    const box = (selector) =>
      document.querySelector(selector).getBoundingClientRect()
    const bar = box('.druxt-example-bar').bottom
    return {
      room: box('.masthead').bottom - bar,
      row: box('.masthead__row').top - bar,
    }
  })

test.describe('the masthead, once the page scrolls', () => {
  for (const path of [RECIPE, '/play', '/entity-explorer']) {
    test(`keeps its menu row alone on ${path}`, async ({ page }) => {
      await visit(page, path)
      const before = await stuck(page)
      // Room to scroll, on a page that may be short.
      await page.addStyleTag({ content: 'main { min-height: 3000px }' })
      await scrollDown(page)
      const after = await stuck(page)
      expect(Math.abs(after.row)).toBeLessThanOrEqual(1)
      expect(after.room).toBeLessThan(before.room)
      expect(after.room).toBeGreaterThanOrEqual(48)
    })
  }

  test('nothing covers its controls, and they work', async ({ page }) => {
    await visit(page, RECIPE)
    await scrollDown(page)
    const covered = await page.evaluate(() =>
      [...document.querySelectorAll('.masthead a, .masthead button')]
        .filter((el) => el.getClientRects().length)
        .filter((el) => {
          const box = el.getBoundingClientRect()
          const hit = (y) =>
            el.contains(document.elementFromPoint(box.x + box.width / 2, y))
          return !hit(box.top + 1) || !hit(box.bottom - 1)
        })
        .map((el) => el.className || el.textContent.trim()),
    )
    expect(covered).toEqual([])
    await openSearch(page)
    // The panel takes the focus once it is open.
    await expect(page.locator('.b-sidebar:visible :focus')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.locator('.b-sidebar:visible')).toHaveCount(0)
    await changeLanguage(page, 'es')
  })

  test('leaves the page where it is when a control takes the focus', async ({
    page,
  }) => {
    await visit(page, RECIPE)
    await scrollDown(page)
    await page
      .locator('.masthead a:visible, .masthead button:visible')
      .last()
      .evaluate((el) => el.focus({ preventScroll: true }))
    // Back through the masthead, and into the bar above it.
    let inBar = false
    for (let i = 0; i < 20 && !inBar; i++) {
      await page.keyboard.press('Shift+Tab')
      inBar = await page.evaluate(
        () => !!document.activeElement.closest('.druxt-example-bar'),
      )
      expect(await page.evaluate(() => window.scrollY)).toBe(900)
    }
    expect(inBar).toBe(true)
  })

  test('hides no link or button the keyboard reaches', async ({ page }) => {
    await visit(page, RECIPE)
    await page.evaluate(() => {
      const links = document.querySelectorAll('.site-footer a[href]')
      links[0].focus()
    })
    const hidden = []
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Shift+Tab')
      const found = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        if (el.closest('.masthead, [data-druxt-example]')) return null
        const edge = document.querySelector('.masthead').getBoundingClientRect()
        const top = el.getBoundingClientRect().top
        return top < edge.bottom - 1 ? el.outerHTML.slice(0, 90) : null
      })
      if (found) hidden.push(found)
    }
    expect(hidden).toEqual([])
  })

  test('has Try it and the code open below it', async ({ page }) => {
    await visit(page, RECIPE)
    await scrollDown(page)
    await pressTool(page, 'guide')
    await expect(guide(page)).toBeVisible()
    const gap = await page.evaluate(
      () =>
        [...document.querySelectorAll('.druxt-example-panel--guide')]
          .find((el) => el.getClientRects().length)
          .getBoundingClientRect().top -
        document.querySelector('.masthead').getBoundingClientRect().bottom,
    )
    expect(gap).toBeGreaterThanOrEqual(0)
  })

  test('scrolls away whole in a short window', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 })
    await visit(page, RECIPE)
    await scrollDown(page)
    // The example bar scrolls away with it, so this is from the window's top.
    const bottom = await page.evaluate(
      () => document.querySelector('.masthead').getBoundingClientRect().bottom,
    )
    expect(bottom).toBeLessThan(0)
  })
})
