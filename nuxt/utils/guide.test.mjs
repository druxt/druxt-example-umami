import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
// The site's own modules are for its bundler: this reads one as an ES module.
const load = async (path) =>
  (await import(`data:text/javascript,${encodeURIComponent(read(path))}`))
    .default

const steps = await load('guide.js')

test('each step names a line its file has once, and one it does not have yet', () => {
  for (const { file, find, change } of steps) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file)
    const text = read(file)
    assert.equal(text.split(find).length - 1, 1, `${file}: ${find}`)
    assert.ok(!text.includes(change), `${file} already has: ${change}`)
  }
})

test('each step is in both languages, and links to pages in each', () => {
  assert.ok(steps.length >= 4 && steps.length <= 6)
  for (const { title, body, to, go } of steps) {
    for (const text of [title, body, go]) {
      assert.ok(text.en && text.es, title.en)
      assert.notEqual(text.en, text.es)
    }
    assert.match(to.en, /^\/en(\/|$)/)
    assert.match(to.es, /^\/es(\/|$)/)
  }
})

test("the reset's words are the same ones in both languages", async () => {
  const text = await load('utils/example-text.js')
  assert.deepEqual(Object.keys(text.es), Object.keys(text.en))
})
