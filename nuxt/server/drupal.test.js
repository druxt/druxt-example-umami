const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const test = require('node:test')
const assert = require('node:assert')
const { searchFeedKey } = require('./drupal')

const recipe = (id, extra = {}) => ({
  uuid: `uuid-${id}`,
  url: `/en/recipes/${id}`,
  title: `Recipe ${id}`,
  ...extra,
})

/** A stand-in for Drupal, serving the search feed as these files. */
const withFeed = async (files, run) => {
  const server = http.createServer((req, res) => {
    const base = `http://127.0.0.1:${server.address().port}`
    const fileList = Object.keys(files).map((name) => `${base}/${name}`)
    const body =
      req.url === '/js-search/settings'
        ? { servers: { druxt: { indexes: { default: { fileList } } } } }
        : files[req.url.slice(1)]
    res.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body || {}))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    return await run(`http://127.0.0.1:${server.address().port}`)
  } finally {
    server.close()
  }
}

const keyOf = (files) => withFeed(files, searchFeedKey)

test('the key is the same however the feed is split and ordered', async () => {
  const one = await keyOf({ 'index-0.json': { a: recipe(1), b: recipe(2) } })
  const two = await keyOf({
    'index-0.json': { b: recipe(2) },
    'index-1.json': { a: recipe(1) },
  })
  assert.match(one, /^[0-9a-f]{16}$/)
  assert.equal(two, one)
})

test('the key changes with a reinstall, and with new content', async () => {
  const before = await keyOf({ 'index-0.json': { a: recipe(1) } })
  const reinstalled = await keyOf({
    'index-0.json': { a: recipe(1, { uuid: 'uuid-new' }) },
  })
  const added = await keyOf({ 'index-0.json': { a: recipe(1), b: recipe(2) } })
  assert.equal(new Set([before, reinstalled, added]).size, 3)
})

test('the key changes when an item moves or goes', async () => {
  const before = await keyOf({ 'index-0.json': { a: recipe(1), b: recipe(2) } })
  const moved = await keyOf({
    'index-0.json': { a: recipe(1, { url: '/en/moved' }), b: recipe(2) },
  })
  const removed = await keyOf({ 'index-0.json': { a: recipe(1) } })
  assert.equal(new Set([before, moved, removed]).size, 3)
})

test('the key stays when only the words of an item change', async () => {
  const before = await keyOf({ 'index-0.json': { a: recipe(1) } })
  const edited = await keyOf({
    'index-0.json': { a: recipe(1, { title: 'Edited' }) },
  })
  assert.equal(edited, before)
})

test('a feed that cannot be read gives an error, not a key', async () => {
  const unread = /search feed could not be read/
  await assert.rejects(keyOf({}), unread)
  await assert.rejects(keyOf({ 'index-0.json': null }), unread)
  const files = { 'index-0.json': { a: recipe(1) }, 'index-1.json': null }
  await assert.rejects(keyOf(files), unread)
})

// Nuxt looks for the variable's name in the file's text.
test('the Nuxt configuration names the variable that carries the key', () => {
  const config = path.join(__dirname, '..', 'nuxt.config.js')
  assert.match(fs.readFileSync(config, 'utf8'), /process\.env\.SEARCH_FEED\b/)
})
