const ARTICLE = '/en/articles/give-your-oatmeal-the-ultimate-makeover'
const RECIPE = '/en/recipes/crema-catalana'

/** Collect uncaught errors: a broken page renders and does nothing. */
function watchErrors(page) {
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

/** The overlay on before the page loads, as a returning visitor has it. */
async function overlayOn(page) {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem(
        'druxt-example',
        JSON.stringify({ overlay: true, guide: false }),
      )
    } catch (e) {
      // No storage: the switch stays off.
    }
  })
}

/**
 * Press one of the bar's switches: in the bar where it has room for them,
 * in its menu where it doesn't.
 *
 * @param {'notes' | 'components' | 'guide'} name - The switch.
 */
async function pressTool(page, name) {
  const inBar = page.locator(`.druxt-example-bar__${name}:visible`)
  if (await inBar.count()) return inBar.click()
  const menu = page.locator('.druxt-example-bar__menu')
  await menu.locator('> summary').click()
  // cspell:ignore Notas
  const words = { notes: /Notes|Notas/, components: /Component/ }
  const item = menu.locator('button', { hasText: words[name] })
  const wasOn = (await item.getAttribute('aria-pressed')) === 'true'
  await item.click()
  // Turning Components on closes the menu, to show the page. The rest leave
  // it open.
  if (name === 'notes' || wasOn) await page.keyboard.press('Escape')
}

/** Sign in through the site's own form with the password grant. */
async function signIn(page) {
  await visit(page, '/login')
  await page.fill('#login-name', process.env.E2E_USER || 'admin')
  await page.fill('#login-pass', process.env.E2E_PASS || 'admin')
  await page.click('.auth__submit')
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), {
    timeout: 30000,
  })
  await hydrated(page)
}

/**
 * A generated page is markup before Vue takes it over: a click before that
 * lands on nothing. Wait for the app to be mounted.
 */
async function hydrated(page) {
  await page.waitForFunction(() => window.$nuxt && window.$nuxt._isMounted)
}

/** Load a page and wait until it is live. */
async function visit(page, path) {
  await page.goto(path)
  await hydrated(page)
}

/** Open the Edit tab on a node page and wait for its form. */
async function openEdit(page, path) {
  await visit(page, path)
  await page.locator('.page-tabs__tab').nth(1).click()
  await page.locator('.edit-form').waitFor()
}

/** Open the sign-in dialog: the masthead's link from md up, the drawer's below. */
async function openSignIn(page) {
  const masthead = page.locator('.masthead__account')
  if (await masthead.isVisible()) {
    await masthead.click()
  } else {
    await page.click('button[aria-label="Open menu"]')
    await page.locator('.drawer__account-link', { hasText: 'Sign in' }).click()
  }
  // Shown, not still fading in: the field takes focus once it is.
  await page.locator('.sign-in__dialog #sign-in-name:focus').waitFor()
}

/** Open the search panel from the masthead, whichever control the width shows. */
const openSearch = (page) =>
  page
    .locator('.masthead__search-icon:visible, .masthead__search:visible')
    .first()
    .click()

module.exports = {
  openSearch,
  openSignIn,
  ARTICLE,
  RECIPE,
  watchErrors,
  overlayOn,
  pressTool,
  signIn,
  hydrated,
  visit,
  openEdit,
}
