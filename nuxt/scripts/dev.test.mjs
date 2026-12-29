import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spare, start } from '@druxt/example-tools/start'
import { environment, example, mockEnv } from './dev.mjs'

const next = (from) => Promise.resolve(from + 1)

test('DRUXT_BASE_URL names the Drupal, ahead of BASE_URL', async () => {
  const drupal = async (env) => (await environment(env, next)).DRUXT_BASE_URL
  assert.equal(
    await drupal({
      DRUXT_BASE_URL: 'https://a.example',
      BASE_URL: 'https://b',
    }),
    'https://a.example'
  )
  assert.equal(
    await drupal({ BASE_URL: 'https://b.example' }),
    'https://b.example'
  )
  assert.equal(
    await drupal({ DRUXT_BASE_URL: ' https://a.example ' }),
    'https://a.example'
  )
})

test('an empty or missing variable names no Drupal', async () => {
  assert.ok(!(await environment({}, next)).DRUXT_BASE_URL)
  const blank = await environment({ DRUXT_BASE_URL: '', BASE_URL: '  ' }, next)
  assert.ok(!blank.DRUXT_BASE_URL)
})

test('the mock takes the first free port, from its own or the one asked for', async () => {
  const tried = []
  const find = (from) => {
    tried.push(from)
    return next(from)
  }
  const port = async (env) => (await environment(env, find)).DRUXT_MOCK_PORT
  assert.equal(await port({}), '3006')
  assert.equal(await port({ DRUXT_MOCK_PORT: '4100' }), '4101')
  assert.equal(await port({ DRUXT_MOCK_PORT: 'soon' }), '3006')
  assert.deepEqual(tried, [3005, 4100, 3005])
})

test('the mock leaves the site its port', async () => {
  const port = async (argv, env = {}) =>
    Number((await environment(env, spare, argv)).DRUXT_MOCK_PORT)
  assert.notEqual(await port(['--port', '3005']), 3005)
  assert.notEqual(await port([], { PORT: '3005' }), 3005)
  const asked = { DRUXT_MOCK_PORT: '4100' }
  assert.notEqual(await port(['-p', '4100'], asked), 4100)
})

test('on the mock the site proxies Drupal through its own origin', () => {
  assert.deepEqual(mockEnv('http://127.0.0.1:3005'), {
    BASE_URL: 'http://127.0.0.1:3005',
    API_PROXY: '1',
    PUBLIC_BASE_URL: '',
    DRUXT_MOCK: '1',
    OAUTH_CLIENT_ID: 'umami_druxt',
  })
})

test('the mock serves the Umami preset with the overlay and the extension', () => {
  assert.equal(example.preset, 'umami')
  assert.deepEqual(example.overlays, ['mock/language-routing-patches.json.gz'])
  assert.equal(example.extension, 'mock/extension.mjs')
  for (const file of [...example.overlays, example.extension]) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file)
  }
})

/** Runs `yarn dev` with everything it would start written down instead. */
const run = async (argv, env) => {
  const events = []
  await start(example, argv, {
    env: await environment(env, next, argv),
    log: () => {},
    running: () => Promise.resolve(false),
    spare: next,
    command: (name, args) => [name, args],
    hold: ({ port, host, inner }) => {
      events.push(['hold', port, host, inner])
      return Promise.resolve({ say: () => {}, watch: () => {} })
    },
    ready: ({ url }) => {
      events.push(['ready', url])
      return Promise.resolve()
    },
    run: (program, args, extra) => {
      events.push([program, args, extra])
      return {}
    },
    together: () => ({ add: (child) => child, stop: () => {} }),
  })
  return events
}

test('with a Drupal named, Nuxt starts against it and no mock starts', async () => {
  const events = await run(['--port', '3001'], {
    BASE_URL: 'https://a.example',
  })
  assert.deepEqual(
    events.map(([name]) => name),
    ['hold', 'nuxt']
  )
  assert.equal(events[0][1], 3001)
  const [, , env] = events[1]
  assert.equal(env.BASE_URL, 'https://a.example')
  assert.equal(env.API_PROXY, undefined)
  assert.equal(env.DRUXT_MOCK, undefined)
})

test('with none named, the page holds the port, then the mock, then Nuxt', async () => {
  const [hold, mock, ready, nuxt] = await run([], { DRUXT_MOCK_PORT: '4100' })
  assert.deepEqual(hold, ['hold', 3000, 'localhost', 3002])
  assert.equal(mock[0], 'decoupled-drupal-mock')
  assert.equal(mock[1][mock[1].indexOf('--port') + 1], '4101')
  assert.equal(mock[1][mock[1].indexOf('--host') + 1], '127.0.0.1')
  assert.deepEqual(ready, ['ready', 'http://127.0.0.1:4101/jsonapi'])
  assert.equal(nuxt[0], 'nuxt')
  for (const [name, value] of Object.entries(mockEnv('http://127.0.0.1:4101')))
    assert.equal(nuxt[2][name], value, name)
})
