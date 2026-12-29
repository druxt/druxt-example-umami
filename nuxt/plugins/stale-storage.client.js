/**
 * Keys an earlier build kept in the browser, which nothing reads now: the
 * Druxt store, which replayed a former build's routes, and the switch of a
 * former overlay. The example's tools keep their own.
 */
const STALE_KEYS = ['druxtCache', 'umamiUi']

export default () => {
  try {
    for (const key of STALE_KEYS) window.localStorage.removeItem(key)
  } catch (e) {
    // Storage may be unavailable; there is nothing to clear then.
  }
}
