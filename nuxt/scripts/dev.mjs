/**
 * `yarn dev`: the Nuxt dev server, against Drupal when one is named and
 * against the Umami mock when none is.
 *
 * DRUXT_BASE_URL names a Drupal, as BASE_URL does. With neither, this starts
 * decoupled-drupal-mock's Umami preset on a free port, waits for it to
 * answer, starts Nuxt against it and stops it when Nuxt stops. A loading page
 * answers on the site's port until then. Arguments go to Nuxt:
 * `yarn dev --port 3001`.
 */
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { plan, spare, start } from '@druxt/example-tools/start'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** The port the mock takes when it is free. */
const MOCK_PORT = 3005

/**
 * What the site needs to run on the mock: Drupal's paths proxied through its
 * own origin, files asked for on that origin too, and the parts Drupal alone
 * can serve left out.
 *
 * @param {string} url - The mock's address.
 * @returns {Record<string, string>} Variables for Nuxt's environment.
 */
export const mockEnv = (url) => ({
  BASE_URL: url,
  API_PROXY: '1',
  PUBLIC_BASE_URL: '',
  DRUXT_MOCK: '1',
  // The consumer mock/extension.mjs answers for, whatever a .env names.
  OAUTH_CLIENT_ID: 'umami_druxt',
})

/** What to start. */
export const example = {
  // The stock preset records released modules only: the overlay records the
  // language routing patches Druxt needs, so /es resolves, and the extension
  // answers for what this site's Drupal adds.
  preset: 'umami',
  overlays: ['mock/language-routing-patches.json.gz'],
  extension: 'mock/extension.mjs',
  // An online editor's preview asks from outside. Elsewhere the site is on
  // this machine alone, or on HOST.
  host: process.versions.webcontainer ? '0.0.0.0' : 'localhost',
  // nuxt.config.js reads Drupal's address from BASE_URL.
  env: ({ mock, url }) => (mock ? mockEnv(url) : { BASE_URL: url }),
}

/**
 * The environment to start with. BASE_URL names a Drupal when DRUXT_BASE_URL
 * does not, and the mock takes the first free port from the one asked for
 * that is not the site's.
 *
 * @param {Record<string, string | undefined>} [env] - The environment.
 * @param {(from: number, taken: number[]) => Promise<number | null>} [find] -
 *   Finds a free port, other than those taken.
 * @param {string[]} [argv] - Nuxt's arguments, which can name the site's port.
 * @returns {Promise<Record<string, string | undefined>>} The environment.
 */
export const environment = async (
  env = process.env,
  find = spare,
  argv = []
) => {
  const drupal = [env.DRUXT_BASE_URL, env.BASE_URL]
    .map((value) => String(value || '').trim())
    .find(Boolean)
  if (drupal) return { ...env, DRUXT_BASE_URL: drupal }
  const asked = Number(env.DRUXT_MOCK_PORT)
  const from = Number.isInteger(asked) && asked > 0 ? asked : MOCK_PORT
  const port = await find(from, [plan(argv, env).port])
  return { ...env, DRUXT_MOCK_PORT: port ? String(port) : undefined }
}

// Run as a script, not imported by a test.
const entry = process.argv[1] ? realpathSync(process.argv[1]) : ''
if (entry === fileURLToPath(import.meta.url)) {
  process.chdir(ROOT)
  const argv = process.argv.slice(2)
  const env = await environment(process.env, spare, argv)
  await start(example, argv, { env })
}
