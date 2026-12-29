const { test, expect } = require('@playwright/test')
const { RECIPE, openEdit } = require('./helpers')
// cspell:ignore Cacerola

// What the edit form saves by itself, before the recipe: a new tag, an
// uploaded photograph and its alt text. The writes are answered here, as
// Drupal answers them, so a run leaves no terms or media behind.
const SPANISH = `/es${RECIPE.replace(/^\/en/, '')}`
const JSON_API = 'application/vnd.api+json'
const TERM = '5a1b0a52-0d0e-4a5e-9d58-6e2b7f3c1a01'
const MEDIA = '5a1b0a52-0d0e-4a5e-9d58-6e2b7f3c1a02'
const FILE = '5a1b0a52-0d0e-4a5e-9d58-6e2b7f3c1a03'

const answer = (route, status, body) =>
  route.fulfill({
    status,
    contentType: JSON_API,
    body: JSON.stringify(body),
  })

/** A picture: Drupal's media, and the file it holds. */
const mediaResource = {
  type: 'media--image',
  id: MEDIA,
  attributes: { langcode: 'en', name: 'casserole.png' },
  relationships: {
    field_media_image: {
      data: {
        type: 'file--file',
        id: FILE,
        meta: { alt: 'casserole', title: '', width: 1, height: 1 },
      },
    },
  },
}
const fileResource = {
  type: 'file--file',
  id: FILE,
  attributes: {
    filename: 'casserole.png',
    uri: { value: 'public://casserole.png', url: '/favicon.ico' },
  },
}

test.describe('what the edit form saves on its own', () => {
  test('a new tag is created and chosen', async ({ page }) => {
    const posts = []
    await page.route('**/jsonapi/taxonomy_term/tags*', (route) => {
      if (route.request().method() !== 'POST') return route.continue()
      const { data } = route.request().postDataJSON()
      posts.push(new URL(route.request().url()).pathname)
      return answer(route, 201, {
        data: { ...data, id: TERM, relationships: {} },
      })
    })
    await openEdit(page, SPANISH)
    const tags = page.locator('.edit-chips')
    await tags.locator('.edit-chips__input').fill('Cacerola')
    await page.locator('.edit-chips__list .is-create').click()
    await expect(
      tags.locator('.edit-chips__chip', { hasText: 'Cacerola' }),
    ).toBeVisible()
    await expect(page.locator('.edit-field__error')).toHaveCount(0)
    expect(posts).toEqual(['/es/jsonapi/taxonomy_term/tags'])
  })

  test('an uploaded photograph becomes the recipe’s', async ({ page }) => {
    const posts = []
    await page.route('**/jsonapi/media/image**', (route) => {
      const request = route.request()
      const { pathname } = new URL(request.url())
      if (request.method() !== 'POST') return route.continue()
      posts.push(pathname)
      return answer(route, 201, {
        data: pathname.endsWith('/field_media_image')
          ? fileResource
          : mediaResource,
      })
    })
    await page.route(`**/jsonapi/file/file/${FILE}*`, (route) =>
      answer(route, 200, { data: fileResource }),
    )
    await openEdit(page, SPANISH)
    await expect(page.locator('.edit-media__name')).not.toBeEmpty()
    await page.locator('.edit-form input[type="file"]').setInputFiles({
      name: 'casserole.png',
      mimeType: 'image/png',
      buffer: Buffer.from('png'),
    })
    await expect(page.locator('.edit-media__name')).toHaveText('casserole.png')
    await expect(page.locator('.edit-media img')).toHaveAttribute(
      'src',
      /\/favicon\.ico$/,
    )
    await expect(page.locator('.edit-field__error')).toHaveCount(0)
    expect(posts).toEqual([
      '/es/jsonapi/media/image/field_media_image',
      '/es/jsonapi/media/image',
    ])
  })

  test('the Spanish form edits the Spanish alt text', async ({ page }) => {
    const patches = []
    await page.route('**/jsonapi/media/image/*', (route) => {
      const request = route.request()
      if (request.method() !== 'PATCH') return route.continue()
      const { data } = request.postDataJSON()
      patches.push(new URL(request.url()).pathname)
      return answer(route, 200, {
        data: {
          ...data,
          attributes: { langcode: 'es', name: 'casserole.png' },
        },
      })
    })
    await openEdit(page, RECIPE)
    const alt = page.locator('[id$="-alt"]')
    await expect(alt).not.toHaveValue('')
    const english = await alt.inputValue()

    await openEdit(page, SPANISH)
    await expect(alt).not.toHaveValue('')
    expect(await alt.inputValue()).not.toBe(english)

    // The form puts Drupal's text back while it is still loading.
    await expect(async () => {
      await alt.fill('Una cacerola')
      await alt.blur()
      expect(patches).toHaveLength(1)
    }).toPass({ timeout: 15000 })
    expect(patches[0]).toMatch(/^\/es\/jsonapi\/media\/image\//)
    await expect(alt).toHaveValue('Una cacerola')

    // The page has it at once, with no reload.
    await page.locator('.page-tabs__tab').first().click()
    await expect(
      page.locator('.node-hero img[alt="Una cacerola"]').first(),
    ).toBeVisible()
  })
})
