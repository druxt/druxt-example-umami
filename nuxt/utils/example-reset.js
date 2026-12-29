import { DRAFTS_KEY } from './edit-drafts'

/**
 * The way back to the fresh demo, for the bar's menu: a signed-in editor, on
 * a backend that has druxt_umami's reset route.
 *
 * @param {object} context - The Nuxt context.
 * @returns {boolean} Whether this visitor may reset the demo.
 */
export const available = ({ $auth, $config }) =>
  ($config || {}).demoReset !== false && !!($auth && $auth.loggedIn)

/**
 * Resets the demo, for everyone on it, and reloads onto the fresh one.
 *
 * @param {object} context - The Nuxt context.
 * @returns {Promise<void>} Resolves when Drupal has taken the request.
 * @throws When Drupal refuses it, with Drupal's own reason.
 */
export default async ({ $auth, store }) => {
  const response = await fetch('/druxt-umami/reset', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: $auth.strategy.token.get(),
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.message || response.statusText)
  // This browser's drafts belong to content that no longer exists as it was.
  try {
    window.localStorage.removeItem(DRAFTS_KEY)
  } catch (e) {
    // No storage, nothing kept.
  }
  store.commit('drafts/discardAll')
  // Drupal is back within seconds; a fresh page reads the fresh demo, and
  // finds the session gone with it.
  window.setTimeout(() => window.location.reload(), 8000)
}
